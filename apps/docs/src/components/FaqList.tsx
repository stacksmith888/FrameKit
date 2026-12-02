import { FAQ } from "@/lib/faq";

export function FaqList() {
  return (
    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
      {FAQ.map((item) => (
        <details key={item.q} className="group p-5">
          <summary className="cursor-pointer list-none font-semibold marker:hidden">
            <span className="flex items-center justify-between gap-4">
              {item.q}
              <span aria-hidden="true" className="text-slate-400 group-open:rotate-45">
                +
              </span>
            </span>
          </summary>
          <p className="m-0 mt-3 text-slate-600">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
