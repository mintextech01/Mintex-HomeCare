import StatsRow from "@/components/StatsRow";

const stats = [
  { value: "500+", label: "Families served" },
  { value: "Mon–Fri", label: "Office hours, 9 AM – 5 PM" },
  { value: "100%", label: "Licensed & bonded caregivers" },
  { value: "100%", label: "Personalized care plans" },
];

/** Home "facts line" (audit Phase 1) — the shared StatsRow, same four facts and wording as before. */
const StatsSection = () => (
  <section className="pb-12 md:pb-14">
    <div className="container mx-auto px-6 md:px-10">
      <StatsRow stats={stats} />
    </div>
  </section>
);

export default StatsSection;
