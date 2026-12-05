export type CounselorListing = {
  id: string;
  name: string;
  focus: string;
  location: string;
};

export const counselors: readonly CounselorListing[] = [
  {
    id: "community-support",
    name: "Community support counselor",
    focus: "Online safety and wellbeing",
    location: "Addis Ababa",
  },
  {
    id: "digital-rights",
    name: "Digital rights support",
    focus: "Online harassment resources",
    location: "Ethiopia",
  },
];
