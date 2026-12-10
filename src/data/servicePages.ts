import type { SiteImageKey } from "@/config/siteImageConfig";

/**
 * Page content for each /services/{slug} page. Names, icons and SEO tags are in serviceIndex.ts.
 * Clinical wording is deliberately conservative (nurses work under physician orders, aides give
 * reminders, not medication): have clinical leadership review before changing it.
 */
export interface ServicePageContent {
  /** H1 split so the second part is highlighted in brand blue. */
  heading: [string, string];
  intro: string;
  imageKey: SiteImageKey;
  /** Three short selling points shown in the hero card and highlight strip. */
  highlights: { title: string; text: string }[];
  included: string[];
  rightFor: string[];
  faqs: { q: string; a: string }[];
  related: string[];
}

export const SERVICE_PAGES: Record<string, ServicePageContent> = {
  "personal-care": {
    heading: ["Personal care at home,", "with dignity first"],
    intro:
      "Needing help in the bathroom is nobody's favorite topic. Our caregivers know that. They help with bathing, dressing and the other private parts of the day quietly, kindly and at your loved one's pace, so they can keep living at home with their dignity intact. Our caregivers are certified home health aides (CHHAs). Each one is background-checked, trained and supervised, and a registered nurse oversees every care plan.",
    imageKey: "svcPersonalCare",
    highlights: [
      { title: "Dignity first", text: "Care at your loved one's pace, with privacy and respect." },
      { title: "Trained caregivers", text: "Certified home health aides, background-checked and supervised." },
      { title: "Flexible hours", text: "A few hours a week up to live-in care." },
    ],
    included: [
      "Bathing, showering and sponge baths",
      "Dressing and undressing",
      "Grooming, hair care, shaving and oral care",
      "Toileting and incontinence care",
      "Safe transfers in and out of bed, chair and shower",
      "Help walking and moving around the home",
      "Repositioning to prevent pressure sores",
      "Medication reminders",
    ],
    rightFor: [
      "Bathing or dressing alone has become difficult or unsafe",
      "There has been a fall, or you worry one could happen",
      "Your loved one is recovering from surgery or a hospital stay",
      "A family member is providing hands-on care and needs help",
      "Memory changes make it hard to keep up with daily routines",
    ],
    faqs: [
      { q: "Who provides personal care?", a: "Personal care is provided by trained, background-checked caregivers such as certified home health aides (CHHAs). Their work is supervised by our registered nurses." },
      { q: "Can we choose the days and times?", a: "Yes. Visits are scheduled around your loved one's routine, from a few hours a week to daily visits or live-in care, and can be adjusted as needs change." },
      { q: "Dad refuses help with bathing. Now what?", a: "You're not the first family to ask. Our caregivers start slowly, explain each step, protect privacy and follow his preferences. We can also try to match a caregiver he feels comfortable with." },
      { q: "How quickly can care start?", a: "Call us for a free consultation. In many cases we can complete an in-home assessment and start care within a few days, and sooner when it's urgent." },
    ],
    related: ["companion-care", "hourly-care", "live-in-24-hour-care"],
  },

  "companion-care": {
    heading: ["Companion care and homemaking", "for seniors"],
    intro:
      "Loneliness and a messy, unsafe home can hurt health as much as illness can. Our companion caregivers bring conversation, a tidy kitchen and someone to go to the doctor's office with. Think of a very reliable friend who also does the laundry.",
    imageKey: "svcCompanionCare",
    highlights: [
      { title: "Friendly company", text: "Conversation, hobbies and outings that brighten the day." },
      { title: "A tidy, safe home", text: "Light housekeeping, laundry and meals taken care of." },
      { title: "Peace of mind", text: "Someone you trust checking in and keeping you updated." },
    ],
    included: [
      "Conversation, games, reading and hobbies",
      "Meal planning and preparation",
      "Light housekeeping and tidying",
      "Laundry and changing bed linens",
      "Grocery shopping and errands",
      "Escorts to doctor's appointments and outings",
      "Medication reminders",
      "Regular updates for family members",
    ],
    rightFor: [
      "Your loved one lives alone or spends long days by themselves",
      "Housework, cooking or shopping has become too much",
      "They have stopped going out or seeing friends",
      "Family lives far away and wants someone checking in",
      "They don't need hands-on care yet, but need support",
    ],
    faqs: [
      { q: "What is the difference between companion care and personal care?", a: "Companion care covers company, household help, meals and errands. Personal care adds hands-on help with bathing, dressing, toileting and mobility. Many families combine both in one care plan." },
      { q: "Can the caregiver drive my parent to appointments?", a: "Caregivers can accompany your loved one to appointments, shopping and outings. Ask us about transportation options when you plan care." },
      { q: "How many hours a week do I need?", a: "It depends on your loved one's needs. Some families start with a few visits a week and add hours over time. We'll recommend a schedule during the free consultation." },
      { q: "Will it be the same caregiver each time?", a: "We aim for consistency and try to keep the same caregiver or small team with your loved one, so they can build a trusting relationship." },
    ],
    related: ["personal-care", "hourly-care", "respite-care"],
  },

  "hourly-care": {
    heading: ["Hourly home care", "on your schedule"],
    intro:
      "Not everyone needs help all day. Maybe it's the morning routine, a few afternoons a week, or the evening stretch before bed. Hourly care brings a caregiver in when you need one, and the plan can grow if needs change. Visits can be mornings, evenings, weekends or overnight, and you can add hours, cut hours or change days whenever you need to.",
    imageKey: "svcHourlyCare",
    highlights: [
      { title: "Pay for what you need", text: "Visits from a few hours a week to daily shifts." },
      { title: "Any time of day", text: "Mornings, evenings, weekends and overnights." },
      { title: "Easy to adjust", text: "Add, reduce or change visits as needs change." },
    ],
    included: [
      "Morning and bedtime routines",
      "Help with bathing, dressing and grooming",
      "Meal preparation and help with eating",
      "Light housekeeping and laundry",
      "Medication reminders",
      "Companionship and activities",
      "Errands and appointment escorts",
      "Short check-in visits for safety",
    ],
    rightFor: [
      "Your loved one is mostly independent but needs help at certain times",
      "A family caregiver needs regular cover for work or school runs",
      "You want to try home care before committing to more hours",
      "Help is needed after a hospital stay for a limited time",
      "Evenings or weekends are the hardest part of the week",
    ],
    faqs: [
      { q: "Is there a minimum number of hours per visit?", a: "Visit lengths depend on the care needed and scheduling. We'll explain the options for your area during the free consultation." },
      { q: "Can we change the schedule later?", a: "Yes. Hourly care is designed to be flexible. Let your care coordinator know and we'll adjust visits as your loved one's needs change." },
      { q: "What can a caregiver do during an hourly visit?", a: "Anything in the care plan: personal care, meals, light housekeeping, companionship, errands and medication reminders. We set the priorities together with you." },
      { q: "Can hourly care become live-in care later?", a: "Yes. Many families start with hourly visits and move to longer shifts or live-in care when needed, without changing agencies." },
    ],
    related: ["personal-care", "companion-care", "live-in-24-hour-care"],
  },

  "live-in-24-hour-care": {
    heading: ["Live-in and 24-hour care", "at home"],
    intro:
      "When your loved one can't safely be alone, home can still be the answer. We offer two options. A live-in caregiver stays in the home and rests at night. Or caregivers work awake shifts around the clock, for people who need help during the night. Nurses oversee both.",
    imageKey: "svcLiveInCare",
    highlights: [
      { title: "Someone always there", text: "Support day and night, in the comfort of home." },
      { title: "Two options", text: "A live-in caregiver or rotating awake shifts." },
      { title: "Nurse supervised", text: "Care plans overseen by our registered nurses." },
    ],
    included: [
      "Help with all daily activities: bathing, dressing, toileting",
      "Safe mobility and transfers, day and night",
      "Meals, light housekeeping and laundry",
      "Medication reminders",
      "Overnight supervision and help",
      "Companionship and engagement throughout the day",
      "Fall prevention and home safety checks",
      "Regular updates for family members",
    ],
    rightFor: [
      "Your loved one can't safely be left alone",
      "They need help during the night or wander at night",
      "Advanced illness, frailty or dementia needs constant support",
      "You want an alternative to a nursing home or assisted living",
      "The family can no longer cover the nights (and everyone is running on coffee)",
    ],
    faqs: [
      { q: "What is the difference between live-in and 24-hour care?", a: "With live-in care, one caregiver stays in the home and has time to sleep at night, so it suits people who sleep through most nights. With 24-hour care, caregivers work in shifts and stay awake, which suits people who need help during the night." },
      { q: "Does a live-in caregiver need their own room?", a: "Yes. A live-in caregiver needs a private place to sleep and rest. We'll talk through the arrangements during the consultation." },
      { q: "Can this replace a nursing home?", a: "For many families, yes. Care at home lets your loved one stay in familiar surroundings with one-on-one attention. We look at each situation honestly before recommending it." },
      { q: "Who supervises the caregivers?", a: "Our registered nurses create the care plan, check in regularly and update the plan as your loved one's condition changes." },
    ],
    related: ["personal-care", "respite-care", "skilled-nursing"],
  },

  "respite-care": {
    heading: ["Respite care", "for family caregivers"],
    intro:
      "Caring for someone you love is a full-time job with no lunch break. Respite care gives you one. A trained caregiver steps in for a few hours, a weekend or a few weeks, follows your loved one's usual routine, and gives you a full report when you're back.",
    imageKey: "svcRespiteCare",
    highlights: [
      { title: "Time for you", text: "A few hours, overnight, or a week away." },
      { title: "Same routine", text: "We follow your loved one's habits and preferences." },
      { title: "Short notice", text: "Call us Monday to Friday, 9 AM – 5 PM when you need cover quickly." },
    ],
    included: [
      "Short visits, full days, overnights or multi-week stays",
      "All the care your loved one usually receives from you",
      "Personal care, meals and medication reminders",
      "Companionship and activities",
      "Cover while you travel, work or recover from illness",
      "Emergency back-up when a family caregiver can't be there",
      "A handover so you know how everything went",
    ],
    rightFor: [
      "You are the main caregiver and feel tired or burned out",
      "You need cover for a trip, work commitment or family event",
      "You are recovering from your own illness or surgery",
      "You want a regular break each week",
      "You'd like to try home care before committing to more",
    ],
    faqs: [
      { q: "How short or long can respite care be?", a: "Respite can be a few hours, an overnight, a weekend or several weeks. It can be one-off or a regular weekly break." },
      { q: "How do you learn my loved one's routine?", a: "Before care starts we visit to learn routines, preferences, medications and anything that helps your loved one feel comfortable, and we put it in the care plan." },
      { q: "Can respite care start at short notice?", a: "Call us Monday to Friday, 9 AM – 5 PM and we'll do our best to arrange care as quickly as possible." },
      { q: "Can respite care turn into ongoing care?", a: "Yes. Many families start with respite and continue with regular hourly or live-in care when they see how much it helps." },
    ],
    related: ["hourly-care", "live-in-24-hour-care", "companion-care"],
  },

  "post-surgery-care": {
    heading: ["Post-surgery &", "hospital-to-home care"],
    intro:
      "The first days and weeks after surgery or a hospital stay are when falls, missed medications and trips back to the hospital are most likely. We help your loved one get home and settled, follow the hospital's discharge plan to the letter, and add skilled nursing when a doctor orders it. The best time to call is before the surgery or discharge date. The second-best time is now.",
    imageKey: "svcPostSurgeryCare",
    highlights: [
      { title: "Follows the plan", text: "Care matches the hospital's discharge instructions." },
      { title: "Nurse visits", text: "Skilled nursing added when your doctor orders it." },
    ],
    included: [
      "Help on discharge day and settling in at home",
      "Mobility help, transfers and fall prevention",
      "Bathing, dressing and personal care while healing",
      "Medication reminders and following the discharge plan",
      "Meals, hydration and light housekeeping",
      "Rides or escorts to follow-up appointments",
      "Nurse visits for wound checks and monitoring, when ordered",
      "Support with home exercise programs from your therapist",
    ],
    rightFor: [
      "Joint replacement, heart, back or other major surgery",
      "A hospital or rehab stay for illness, a fall or a stroke",
      "Being discharged home and living alone",
      "Family can't take enough time off to help",
      "Reducing the risk of a fall or return to hospital",
    ],
    faqs: [
      { q: "When should we arrange care?", a: "Ideally before the surgery or discharge date. Call us as soon as you know, and we can have a plan ready for the day your loved one comes home." },
      { q: "Can you provide nursing care after surgery?", a: "Yes. Our licensed nurses can provide skilled care such as wound care and monitoring when it is ordered by your physician. Caregivers handle day-to-day support." },
      { q: "How long does post-surgery care last?", a: "As long as it's needed, often a few days to several weeks. We adjust hours as your loved one gets stronger." },
      { q: "Do you coordinate with the hospital or doctor?", a: "We follow the discharge instructions and can coordinate with the care team. Bring the discharge papers to your consultation so we can build the plan around them." },
    ],
    related: ["skilled-nursing", "therapy-support", "wound-care"],
  },

  "skilled-nursing": {
    heading: ["Skilled nursing", "at home"],
    intro:
      "Some care needs a nurse, not a waiting room. Our New Jersey-licensed RNs and LPNs bring clinical care home, from assessments to managing long-term conditions and doctor-ordered treatments. Visits can be short, or a nurse can stay for a full private-duty shift. All clinical treatment follows your doctor's orders.",
    imageKey: "svcSkilledNursing",
    highlights: [
      { title: "Licensed nurses", text: "Care from New Jersey-licensed RNs and LPNs." },
      { title: "Physician-directed", text: "Clinical care follows your doctor's orders." },
      { title: "Visits or shifts", text: "Short nurse visits or longer private-duty shifts." },
    ],
    included: [
      "Nursing assessments and care planning",
      "Monitoring vital signs and symptoms",
      "Chronic condition care (diabetes, heart failure, COPD and more)",
      "Medication administration and management",
      "Wound care and dressing changes",
      "IV therapy and injections, as ordered",
      "Catheter, ostomy and feeding tube care",
      "Teaching patients and families how to manage care",
    ],
    rightFor: [
      "A new diagnosis or a complex chronic condition",
      "Medical tasks a family member can't safely do",
      "Recovery after surgery that needs clinical monitoring",
      "Frequent hospital visits you want to prevent",
      "Serious illness where comfort and symptom care matter most",
    ],
    faqs: [
      { q: "What's the difference between an RN and an LPN?", a: "Registered nurses (RNs) carry out assessments, create and update care plans and handle more complex care. Licensed practical nurses (LPNs) provide many hands-on nursing tasks under an RN's supervision." },
      { q: "Do I need a doctor's order for skilled nursing?", a: "Many skilled nursing tasks, such as IV therapy, injections and some wound care, require a physician's order. We can help coordinate with your doctor." },
      { q: "Can a nurse stay for a full shift?", a: "Yes. Depending on needs, we can provide short skilled visits or longer private-duty nursing shifts." },
      { q: "How do I pay for skilled nursing?", a: "Payment options depend on the type of care and your coverage. Talk to us about your situation and we'll explain what applies." },
    ],
    related: ["wound-care", "iv-therapy", "medication-management"],
  },

  "therapy-support": {
    heading: ["Rehab & therapy", "support at home"],
    intro:
      "Therapy sessions are an hour or two a week. Recovery happens in all the hours between. We help your loved one keep practicing at home, working alongside their licensed physical, occupational and speech therapists. The goal is simple: fewer falls, more confidence. Exercises always follow a plan from a licensed therapist or physician.",
    imageKey: "svcTherapySupport",
    highlights: [
      { title: "Steady progress", text: "Practice between sessions, every day." },
      { title: "PT, OT & speech", text: "Support for mobility, daily tasks and communication." },
      { title: "Safer at home", text: "Fewer falls and more confidence moving around." },
    ],
    included: [
      "Help with home exercise programs from the therapist",
      "Walking practice and safe use of walkers or canes",
      "Practicing daily tasks like dressing, cooking and bathing",
      "Support with speech and swallowing exercises",
      "Home safety and fall-prevention checks",
      "Encouragement and motivation to keep going",
      "Progress updates for family and the care team",
    ],
    rightFor: [
      "Recovery after a stroke, joint replacement or fracture",
      "Weakness after a hospital stay or long illness",
      "Parkinson's, MS or another condition affecting movement",
      "Difficulty speaking or swallowing",
      "Fear of falling that limits daily life",
    ],
    faqs: [
      { q: "Do you provide physical, occupational and speech therapy?", a: "We support therapy goals at home and work alongside licensed physical, occupational and speech therapists. Contact us to discuss the therapy your loved one needs and how we can help." },
      { q: "Do I need a therapist's plan?", a: "Exercises should follow a plan from a licensed therapist or physician. We help your loved one follow that plan safely between sessions." },
      { q: "Can therapy support be combined with other care?", a: "Yes. It is often combined with personal care, post-surgery care or skilled nursing in one care plan." },
      { q: "How do we know it's working?", a: "We track progress such as walking distance, independence with daily tasks and confidence, and share updates with you and the care team." },
    ],
    related: ["physical-therapy", "occupational-therapy", "speech-therapy"],
  },

  // ── Nursing Care at Home: the six services on the homepage "Nursing care at home" cards ──
  // Same conservative wording as therapy-support above.

  "physical-therapy": {
    heading: ["Physical therapy", "support at home"],
    intro:
      "The physical therapist gives your loved one a list of exercises. Then life happens, and the list ends up under the fruit bowl. We help them actually do the exercises, safely and every day, to rebuild strength, balance and mobility between therapy sessions. We work alongside your licensed physical therapist, and exercises always follow a plan from a licensed physical therapist or physician.",
    imageKey: "svcPhysicalTherapy",
    highlights: [
      { title: "Daily practice", text: "Exercises done safely between therapy sessions." },
      { title: "Safer mobility", text: "Walking practice and fall prevention at home." },
      { title: "Therapist's plan", text: "We follow the plan from your licensed therapist." },
    ],
    included: [
      "Help with the home exercise program from the physical therapist",
      "Walking practice and safe use of walkers or canes",
      "Help getting in and out of bed, chairs and the shower safely",
      "Home safety and fall-prevention checks",
      "Encouragement on the days motivation runs low",
      "Progress updates for family and the care team",
    ],
    rightFor: [
      "Recovery after a joint replacement, fracture or surgery",
      "Weakness after a hospital stay or long illness",
      "Recovery after a stroke",
      "Parkinson's, MS or another condition affecting movement",
      "Fear of falling that limits daily life",
    ],
    faqs: [
      { q: "Do you provide physical therapy?", a: "We support physical therapy goals at home and work alongside licensed physical therapists. Contact us to discuss what your loved one needs and how we can help." },
      { q: "Do I need a therapist's plan?", a: "Yes. Exercises should follow a plan from a licensed physical therapist or physician. We help your loved one follow that plan safely between sessions." },
      { q: "Can this be combined with other care?", a: "Yes. It is often combined with personal care, post-surgery care or skilled nursing in one care plan." },
      { q: "How do we know it's working?", a: "We track progress such as walking distance, balance and confidence moving around, and share updates with you and the care team." },
    ],
    related: ["therapy-support", "post-surgery-care", "personal-care"],
  },

  "occupational-therapy": {
    heading: ["Occupational therapy", "support at home"],
    intro:
      "Buttoning a shirt. Making tea. Getting in and out of the tub. After an illness, injury or stroke, everyday tasks can feel like learning to drive again. We help your loved one practice them at home, following the plan from their licensed occupational therapist.",
    imageKey: "svcOccupationalTherapy",
    highlights: [
      { title: "More independence", text: "Practice with the tasks of everyday life." },
      { title: "Real routines", text: "Skills practiced in your own home." },
      { title: "Therapist's plan", text: "We follow the plan from your licensed therapist." },
    ],
    included: [
      "Practicing dressing, grooming and bathing",
      "Practicing simple cooking and kitchen tasks safely",
      "Help using adaptive equipment the therapist recommends",
      "Setting up the home to make daily tasks easier and safer",
      "Encouragement to keep routines going between sessions",
      "Progress updates for family and the care team",
    ],
    rightFor: [
      "Difficulty with dressing, bathing or eating after an illness or injury",
      "Recovery after a stroke",
      "Arthritis or weakness in the hands and arms",
      "Memory changes that make daily routines harder",
      "Wanting to stay independent at home for longer",
    ],
    faqs: [
      { q: "Do you provide occupational therapy?", a: "We support occupational therapy goals at home and work alongside licensed occupational therapists. Contact us to discuss what your loved one needs and how we can help." },
      { q: "Do I need a therapist's plan?", a: "Yes. Activities should follow a plan from a licensed occupational therapist or physician. We help your loved one practice that plan safely between sessions." },
      { q: "Can this be combined with other care?", a: "Yes. It is often combined with personal care, companion care or post-surgery care in one care plan." },
      { q: "How do we know it's working?", a: "We track how independently your loved one manages daily tasks and share updates with you and the care team." },
    ],
    related: ["therapy-support", "personal-care", "post-surgery-care"],
  },

  "speech-therapy": {
    heading: ["Speech therapy", "support at home"],
    intro:
      "A stroke, Parkinson's or other conditions can make speaking, understanding or swallowing harder. Our caregivers help your loved one practice the exercises their licensed speech-language pathologist (SLP) prescribed, calmly and at a comfortable pace. And at mealtimes, they follow the swallowing guidance closely.",
    imageKey: "svcSpeechTherapy",
    highlights: [
      { title: "Patient practice", text: "Exercises at a calm, comfortable pace." },
      { title: "Safer meals", text: "Following swallowing guidance at mealtimes." },
      { title: "Therapist's plan", text: "We follow the plan from your licensed therapist." },
    ],
    included: [
      "Help practicing speech and communication exercises",
      "Support with swallowing exercises, as instructed",
      "Following diet and mealtime guidance from the care team",
      "Daily, encouraging conversation (the best practice there is)",
      "Progress updates for family and the care team",
    ],
    rightFor: [
      "Speech or language changes after a stroke",
      "Parkinson's or another condition affecting speech",
      "Difficulty swallowing",
      "Losing confidence talking with family and friends",
    ],
    faqs: [
      { q: "Do you provide speech therapy?", a: "We support speech therapy goals at home and work alongside licensed speech-language pathologists. Contact us to discuss what your loved one needs and how we can help." },
      { q: "Do I need a therapist's plan?", a: "Yes. Exercises and swallowing guidance should come from a licensed speech-language pathologist or physician. We help your loved one follow that plan between sessions." },
      { q: "Can this be combined with other care?", a: "Yes. It is often combined with personal care, companion care or skilled nursing in one care plan." },
      { q: "How do we know it's working?", a: "We note changes in communication, confidence and mealtimes, and share updates with you and the care team." },
    ],
    related: ["therapy-support", "companion-care", "skilled-nursing"],
  },

  "iv-therapy": {
    heading: ["IV therapy", "at home"],
    intro:
      "IV treatment doesn't have to mean a trip to the clinic every day. Our licensed nurses give IV treatments at home, following your physician's orders, and watch closely for any problems. Every treatment is given by an RN or LPN, never by an aide.",
    imageKey: "svcIvTherapy",
    highlights: [
      { title: "Licensed nurses", text: "Every treatment by an RN or LPN." },
      { title: "Doctor's orders", text: "Care follows your physician's treatment plan." },
      { title: "Fewer trips", text: "Treatment at home instead of the clinic." },
    ],
    included: [
      "IV antibiotics, as ordered",
      "IV hydration, as ordered",
      "IV line and PICC line care and flushing",
      "Injections, as ordered",
      "Monitoring for signs of infection or line problems",
      "Teaching patients and families what to watch for",
    ],
    rightFor: [
      "IV antibiotics or hydration prescribed after discharge",
      "A PICC line or IV line that needs regular care",
      "Frequent trips to an infusion clinic that are hard to manage",
      "Someone who would rather recover at home",
    ],
    faqs: [
      { q: "Do I need a doctor's order for IV therapy?", a: "Yes. IV therapy is provided under a physician's order. We can help coordinate with your doctor or the discharge team." },
      { q: "Who provides the care?", a: "IV therapy is provided by our licensed nurses (RNs and LPNs), not by aides." },
      { q: "What happens if there's a problem with the IV line?", a: "Nurses watch for warning signs such as redness, swelling, fever or line problems, and contact your physician when needed. In an emergency, call 911." },
      { q: "Can caregivers help between nurse visits?", a: "Yes. Caregivers can help with personal care and mobility and report any concerns to the nurse, while the nurse handles all IV treatment." },
    ],
    related: ["wound-care", "skilled-nursing", "post-surgery-care"],
  },

  "wound-care": {
    heading: ["Wound care", "at home"],
    intro:
      "A wound heals best when it's cared for properly and on time. Our licensed nurses assess wounds, change dressings and give treatment at home, following your physician's orders, and keep a close eye out for infection. Every treatment is done by an RN or LPN, not an aide.",
    imageKey: "svcWoundCare",
    highlights: [
      { title: "Licensed nurses", text: "Every treatment by an RN or LPN." },
      { title: "Doctor's orders", text: "Care follows your physician's treatment plan." },
      { title: "Fewer trips", text: "Treatment at home instead of the clinic." },
    ],
    included: [
      "Surgical wound care and dressing changes",
      "Pressure injury (bedsore) care and prevention",
      "Diabetic and other chronic wound care",
      "Monitoring for signs of infection",
      "Repositioning and skin checks to prevent new wounds",
      "Teaching patients and families how to protect healing wounds",
    ],
    rightFor: [
      "A surgical wound that needs regular dressing changes",
      "Pressure sores or slow-healing diabetic wounds",
      "Frequent trips to a wound clinic that are hard to manage",
      "Someone with limited mobility who is at risk of skin breakdown",
    ],
    faqs: [
      { q: "Do I need a doctor's order for wound care?", a: "Yes. Wound treatments are provided under a physician's order. We can help coordinate with your doctor or the discharge team." },
      { q: "Who provides the care?", a: "Wound care is provided by our licensed nurses (RNs and LPNs), not by aides." },
      { q: "What happens if the wound gets worse?", a: "Nurses watch for warning signs such as redness, swelling, drainage or fever, and contact your physician when needed. In an emergency, call 911." },
      { q: "Can caregivers help between nurse visits?", a: "Yes. Caregivers can help with personal care, repositioning and mobility and report any concerns to the nurse, while the nurse handles all wound treatment." },
    ],
    related: ["iv-therapy", "skilled-nursing", "post-surgery-care"],
  },

  "dementia-care": {
    heading: ["Alzheimer's & dementia", "care at home"],
    intro:
      "Memory loss affects the whole family. Our caregivers help keep your loved one safe, calm and as independent as possible at home, while giving you room to be their son or daughter again, not only their caregiver.",
    imageKey: "svcDementiaCare",
    highlights: [
      { title: "Specially trained", text: "Caregivers trained in dementia care and communication." },
      { title: "Familiar routines", text: "Consistent caregivers and calm, predictable days." },
      { title: "Safety first", text: "Supervision and home safety to prevent falls and wandering." },
    ],
    included: [
      "Supervision and companionship during the day or night",
      "Keeping a consistent, familiar daily routine",
      "Gentle reminders and calm redirection when confused or anxious",
      "Patient help with bathing, dressing, grooming and toileting",
      "Meals, snacks and making sure enough fluids are taken",
      "Medication reminders",
      "Activities that engage memory, such as music, photos and simple tasks",
      "Home safety checks and help preventing wandering",
      "Updates for family and coordination with doctors",
    ],
    rightFor: [
      "Memory loss is making everyday tasks hard or unsafe",
      "Your loved one has gotten lost or tried to leave home",
      "Confusion or agitation gets worse in the late afternoon or evening",
      "Safety worries, such as the stove left on or doors left open",
      "A family caregiver is exhausted and needs regular support",
    ],
    faqs: [
      { q: "Are your caregivers trained in dementia care?", a: "Yes. Caregivers who support clients with Alzheimer's and dementia receive dementia care training, including communication, calm redirection and safety. Their care plans are overseen by our registered nurses." },
      { q: "Can you help at night or around the clock?", a: "Yes. Many people with dementia need more help in the evening or overnight. We offer evening and overnight shifts, live-in care and 24-hour care." },
      { q: "Will my loved one have the same caregiver?", a: "Consistency matters with memory loss, so we aim to keep the same caregiver or a small team, and we introduce any new caregiver carefully." },
      { q: "What if needs change as the condition progresses?", a: "Our nurses review the care plan regularly and adjust hours and support as needs change. We'll always talk honestly with you about the level of care your loved one needs." },
    ],
    related: ["live-in-24-hour-care", "respite-care", "personal-care"],
  },

  "medication-management": {
    heading: ["Medication", "management at home"],
    intro:
      "Seven bottles, three doctors and one kitchen counter. It's no wonder missed doses, double doses and confusing prescriptions send so many older adults back to the hospital. A licensed nurse reviews every medication, sets up the pill organizer, and caregivers handle reminders and watch for problems.",
    imageKey: "svcMedicationManagement",
    highlights: [
      { title: "Nurse reviews", text: "Medication lists checked by a licensed nurse." },
      { title: "On schedule", text: "Reminders so doses aren't missed or doubled." },
      { title: "Early warnings", text: "Side effects and changes spotted and reported." },
    ],
    included: [
      "Nurse review of all medications and supplements",
      "Weekly pill organizer setup by a nurse",
      "Medication reminders from caregivers",
      "Medication administration by a nurse, when ordered",
      "Watching for side effects and changes in condition",
      "Prescription pick-ups and refill tracking",
      "An up-to-date medication list for doctors and family",
      "Coordination with physicians and pharmacies",
    ],
    rightFor: [
      "Your loved one takes several medications a day",
      "Doses have been missed, doubled or mixed up",
      "Memory changes make it hard to keep track",
      "Prescriptions changed after a hospital stay",
      "Family can't check medications every day",
    ],
    faqs: [
      { q: "Can a caregiver give medication?", a: "Caregivers provide reminders and help your loved one follow their routine. Medication setup, review and administration are handled by our licensed nurses, as allowed under New Jersey rules and your physician's orders." },
      { q: "What do you do if a dose is missed?", a: "Caregivers report missed doses or problems to the nurse, who follows the physician's instructions and keeps the family informed." },
      { q: "Do you work with our pharmacy and doctors?", a: "Yes. We keep a current medication list and coordinate with your doctors and pharmacy when prescriptions change." },
      { q: "Can medication management be added to other care?", a: "Yes. It is often part of personal care, companion care or post-surgery care plans." },
    ],
    related: ["skilled-nursing", "personal-care", "post-surgery-care"],
  },
};
