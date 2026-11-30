import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PortfolioContent } from "@/lib/portfolio";
export function ContentCollections({
  content,
  onServices,
  onTestimonials,
}: {
  content: PortfolioContent;
  onServices: (value: PortfolioContent["services"]) => void;
  onTestimonials: (value: PortfolioContent["testimonials"]) => void;
}) {
  return (
    <>
      <div className="panel-divider" />
      <div className="section-heading">
        <h2>الخدمات</h2>
        <Button
          variant="outline"
          size="sm"
          disabled={content.services.length >= 12}
          onClick={() => onServices([...content.services, { title: "", description: "", url: "" }])}
        >
          <Plus />
          إضافة خدمة
        </Button>
      </div>
      {content.services.map((s, i) => (
        <div className="border-b border-border pb-4" key={i}>
          <div className="flex items-center gap-3">
            <label className="field flex-1">
              <span className="field-label">عنوان الخدمة {i + 1}</span>
              <input
                value={s.title}
                onChange={(e) =>
                  onServices(
                    content.services.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)),
                  )
                }
                maxLength={120}
              />
            </label>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`حذف الخدمة ${i + 1}`}
              onClick={() => onServices(content.services.filter((_, j) => j !== i))}
            >
              <Trash2 />
            </Button>
          </div>
          <label className="field">
            <span className="field-label">وصف الخدمة {i + 1}</span>
            <textarea
              value={s.description}
              onChange={(e) =>
                onServices(
                  content.services.map((x, j) =>
                    j === i ? { ...x, description: e.target.value } : x,
                  ),
                )
              }
              maxLength={1000}
            />
          </label>
          <label className="field">
            <span className="field-label">رابط الحجز {i + 1}</span>
            <input
              dir="ltr"
              type="url"
              value={s.url}
              onChange={(e) =>
                onServices(
                  content.services.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)),
                )
              }
            />
          </label>
        </div>
      ))}
      <div className="panel-divider" />
      <div className="section-heading">
        <h2>شهادات العملاء</h2>
        <Button
          variant="outline"
          size="sm"
          disabled={content.testimonials.length >= 20}
          onClick={() =>
            onTestimonials([...content.testimonials, { name: "", role: "", quote: "" }])
          }
        >
          <Plus />
          إضافة شهادة
        </Button>
      </div>
      {content.testimonials.map((t, i) => (
        <div className="border-b border-border pb-4" key={i}>
          <div className="flex items-center gap-3">
            <label className="field flex-1">
              <span className="field-label">اسم العميل {i + 1}</span>
              <input
                value={t.name}
                onChange={(e) =>
                  onTestimonials(
                    content.testimonials.map((x, j) =>
                      j === i ? { ...x, name: e.target.value } : x,
                    ),
                  )
                }
                maxLength={120}
              />
            </label>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`حذف الشهادة ${i + 1}`}
              onClick={() => onTestimonials(content.testimonials.filter((_, j) => j !== i))}
            >
              <Trash2 />
            </Button>
          </div>
          <label className="field">
            <span className="field-label">المنصب أو الشركة {i + 1}</span>
            <input
              value={t.role}
              onChange={(e) =>
                onTestimonials(
                  content.testimonials.map((x, j) =>
                    j === i ? { ...x, role: e.target.value } : x,
                  ),
                )
              }
            />
          </label>
          <label className="field">
            <span className="field-label">نص الشهادة {i + 1}</span>
            <textarea
              value={t.quote}
              onChange={(e) =>
                onTestimonials(
                  content.testimonials.map((x, j) =>
                    j === i ? { ...x, quote: e.target.value } : x,
                  ),
                )
              }
              maxLength={1500}
            />
          </label>
        </div>
      ))}
    </>
  );
}
