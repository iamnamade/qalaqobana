export type RoomTypeId = "private" | "public";
export type RoomTypeIcon = "lock" | "globe";
export type CategoryIcon =
  | "user"
  | "users"
  | "building"
  | "house"
  | "leaf"
  | "paw"
  | "bird"
  | "globe"
  | "film"
  | "waves";

export interface RoomTypeOption {
  description: string;
  icon: RoomTypeIcon;
  id: RoomTypeId;
  label: string;
}

export interface CategoryOption {
  icon: CategoryIcon;
  id: string;
  label: string;
}

export const roomTypeOptions: RoomTypeOption[] = [
  {
    id: "private",
    label: "პირადი",
    description: "მხოლოდ მოწვეული მეგობრებისთვის",
    icon: "lock",
  },
  {
    id: "public",
    label: "საჯარო",
    description: "ყველას შეუძლია შემოუერთდეს",
    icon: "globe",
  },
];

export const playerCountOptions = [2, 3, 5, 6, 7, 8, 9, 10] as const;
export const roundCountOptions = [2, 3, 5, 6, 7, 8, 9, 10] as const;

export const categoryOptions: CategoryOption[] = [
  { id: "name", label: "სახელი", icon: "user" },
  { id: "surname", label: "გვარი", icon: "users" },
  { id: "city", label: "ქალაქი", icon: "building" },
  { id: "village", label: "სოფელი", icon: "house" },
  { id: "plant", label: "მცენარე", icon: "leaf" },
  { id: "animal", label: "ცხოველი", icon: "paw" },
  { id: "bird", label: "ფრინველი", icon: "bird" },
  { id: "country", label: "ქვეყანა", icon: "globe" },
  { id: "movie", label: "ფილმი", icon: "film" },
  { id: "river", label: "მდინარე", icon: "waves" },
];

export const minimumCategorySelection = 5;
export const stopTimerSeconds = 5;

export const createRoomGuideSteps = [
  "თამაში იწყება შემთხვევითი ქართული ასოთი.",
  "შეავსე ყველა არჩეული კატეგორია რაც შეიძლება სწრაფად.",
  "როცა მზად იქნები, დააჭირე „სტოპ!“ ღილაკს.",
  "ყველას აქვს 5 წამი პასუხების დასასრულებლად.",
  "კატეგორიები მოწმდება და საბოლოო ქულები ითვლება.",
] as const;
