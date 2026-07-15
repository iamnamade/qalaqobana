export type AboutValueIcon = "heart" | "rocket" | "shield" | "trophy";

export interface AboutValue {
  description: string;
  icon: AboutValueIcon;
  title: string;
}

export const storyParagraphs = [
  "ქალაქობანა კლასიკური ქართული თამაშის თანამედროვე ონლაინ ვერსიაა, სადაც მეგობრები დისტანციურად მარტივად ერთვებიან.",
  "პროექტი აერთიანებს მარტივ გეიმფლეის, სამართლიან კონკურენციას, რეიტინგებს და მუდმივ განვითარებას.",
];

export const aboutValues: AboutValue[] = [
  {
    title: "სამართლიანი თამაში",
    description: "ყოველი რაუნდი თანაბარ წესებზე, მკაფიო ქულებზე და პატიოსან კონკურენციაზეა აგებული.",
    icon: "heart",
  },
  {
    title: "უსაფრთხოება",
    description: "ჩვენ ვიცავთ სამართლიან გარემოს, სადაც ყველა მოთამაშეს თანაბარი შანსი აქვს.",
    icon: "shield",
  },
  {
    title: "კონკურენცია",
    description: "შეაგროვე ქულები, მოიგე მატჩები და შეადარე შედეგები ქართულ ლიდერბორდზე.",
    icon: "trophy",
  },
  {
    title: "განვითარება",
    description: "ვამატებთ ახალ რეჟიმებს, ვხვეწთ თამაშს და ვამზადებთ შემდეგ დიდ განახლებებს.",
    icon: "rocket",
  },
];

export type ProjectFeatureIcon =
  | "coins"
  | "gauge"
  | "layout"
  | "list"
  | "star"
  | "users";

export interface ProjectFeature {
  icon: ProjectFeatureIcon;
  title: string;
}

export const projectFeatures: ProjectFeature[] = [
  { icon: "users", title: "მულტიფლეიერ ოთახები" },
  { icon: "list", title: "ლიდერბორდები" },
  { icon: "star", title: "მოთამაშის რეიტინგი" },
  { icon: "gauge", title: "სწრაფი თამაში" },
  { icon: "coins", title: "სამართლიანი ქულები" },
  { icon: "layout", title: "რესპონსიული დიზაინი" },
];

export const developerProfile = {
  name: "Luka Kharaishvili",
  role: "Developer & Full Stack Developer",
  description:
    "ქალაქობანა ბავშვობის საყვარელი თამაშის სწრაფ და დახვეწილ ონლაინ გამოცდილებად გადმოტანის იდეით შეიქმნა.",
};
