import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { contentSchema, projectSchema, slugSchema, parseContent } from './portfolio';
export const savePortfolio = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({slug:slugSchema,theme:z.enum(['ember','sage','violet','mono','light']),specialty:z.string().max(80),content:contentSchema,projects:z.array(projectSchema).max(50),published:z.boolean()})).handler(async({data,context})=>{
 if(data.content.avatar.startsWith('storage:') && !data.content.avatar.startsWith(`storage:${context.userId}/`)) throw new Error('الصورة لا تنتمي إلى حسابك.');
 const {data:portfolio,error}=await context.supabase.from('portfolios').upsert({user_id:context.userId,slug:data.slug,theme:data.theme,specialty:data.specialty,content:data.content,published:data.published},{onConflict:'user_id'}).select('id,slug,published,active').single();
 if(error||!portfolio) throw new Error(error?.code==='23505'?'هذا الرابط مستخدم بالفعل. اختر رابطاً آخر.':'تعذر حفظ البورتفوليو.');
 const {data:existing,error:readError}=await context.supabase.from('portfolio_projects').select('id').eq('portfolio_id',portfolio.id); if(readError) throw new Error('تعذر قراءة المشاريع.');
 const kept = new Set(data.projects.map(p=>p.id)); const removed=(existing??[]).filter(p=>!kept.has(p.id)).map(p=>p.id);
 if(removed.length) {const {error:deleteError}=await context.supabase.from('portfolio_projects').delete().eq('portfolio_id',portfolio.id).in('id',removed); if(deleteError) throw new Error('تعذر حذف المشاريع.');}
 if(data.projects.length) {const {error:projectError}=await context.supabase.from('portfolio_projects').upsert(data.projects.map((p,i)=>({...p,portfolio_id:portfolio.id,display_order:i}))); if(projectError) throw new Error('تعذر حفظ المشاريع.');}
 const {error:profileError}=await context.supabase.from('profiles').update({display_name:data.content.name,avatar_url:data.content.avatar,preferences:{theme:data.theme}}).eq('id',context.userId); if(profileError) throw new Error('تعذر حفظ الملف الشخصي.');
 return portfolio;
});
export const getPublicPortfolio = createServerFn({method:'GET'}).inputValidator(slugSchema).handler(async({data})=>{
 const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY']; if(!url||!key) throw new Error('الخدمة غير متاحة');
 const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers); if(headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
 const {data:portfolio,error}=await client.from('portfolios').select('id,slug,theme,content,published,user_id').eq('slug',data).eq('published',true).eq('active',true).maybeSingle(); if(error)throw new Error('تعذر تحميل البورتفوليو'); if(!portfolio)return null;
 const {data:projects,error:projectError}=await client.from('portfolio_projects').select('id,title,summary,image_url,live_url,tags').eq('portfolio_id',portfolio.id).order('display_order');if(projectError)throw new Error('تعذر تحميل المشاريع');
 const content=parseContent(portfolio.content);
 if(content.avatar.startsWith(`storage:${portfolio.user_id}/`)) {
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:signed}=await supabaseAdmin.storage.from('portfolio-media').createSignedUrl(content.avatar.slice(8),3600);
  content.avatar=signed?.signedUrl??'';
 } else if(content.avatar.startsWith('storage:')) content.avatar='';
 return {id:portfolio.id,slug:portfolio.slug,theme:portfolio.theme,published:portfolio.published,content,projects:(projects??[]).map(p=>({...p,image_url:p.image_url??'',live_url:p.live_url??''}))};
});
