export type Role = "parent" | "teacher" | "admin";
export type ApprovalStatus = "pending" | "approved" | "rejected";
export type BoardType = "notice" | "newsletter" | "photo" | "video" | "resource";
export type Visibility = "public" | "parents_only" | "class_only";
export type AssetType = "image" | "video_file" | "video_embed" | "file";
export type EventCategory = "행사" | "견학" | "휴원" | "생일" | "학부모";

export interface DaycareClass {
  id: string;
  name: string;
  ageGroup: string;
  tagline: string;
  description: string;
  teacherName: string;
  capacity: number;
  accentColor: string;
  sortOrder: number;
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  approvalStatus: ApprovalStatus;
  fullName: string;
  childName?: string;
  classId?: string;
  phone?: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export interface MediaAsset {
  id: string;
  assetType: AssetType;
  url: string;
  thumbnailUrl?: string;
  externalUrl?: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  isPrivate: boolean;
  sortOrder: number;
  downloadCount: number;
}

export interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  content: string;
  createdAt: string;
}

export interface Post {
  id: string;
  boardType: BoardType;
  visibility: Visibility;
  classId?: string;
  category?: string;
  title: string;
  content: string;
  isPinned: boolean;
  viewCount: number;
  likes: string[];
  authorId: string;
  authorName: string;
  media: MediaAsset[];
  comments: PostComment[];
  createdAt: string;
  updatedAt: string;
}

export interface GuestbookEntry {
  id: string;
  authorId?: string;
  authorName: string;
  passwordHash?: string;
  content: string;
  isSecret: boolean;
  isApproved: boolean;
  replyContent?: string;
  replyAuthor?: string;
  repliedAt?: string;
  createdAt: string;
}

export interface MealPlan {
  id: string;
  mealDate: string; // YYYY-MM-DD
  morningSnack: string;
  lunchMenu: string;
  afternoonSnack: string;
  allergyNote: string;
  photoUrl?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  category: EventCategory;
  description: string;
}

export interface AdmissionInquiry {
  id: string;
  parentName: string;
  phone: string;
  childAge: string;
  desiredDate: string;
  message: string;
  status: "new" | "contacted" | "completed";
  adminNote?: string;
  createdAt: string;
}

export interface SiteSettings {
  daycareName: string;
  slogan: string;
  directorName: string;
  directorGreeting: string;
  address: string;
  phone: string;
  operatingHours: string;
  email: string;
  popupEnabled: boolean;
  popupTitle: string;
  popupContent: string;
  guestbookRequireApproval: boolean;
}

export interface DatabaseSchema {
  classes: DaycareClass[];
  users: User[];
  posts: Post[];
  guestbook: GuestbookEntry[];
  mealPlans: MealPlan[];
  events: CalendarEvent[];
  inquiries: AdmissionInquiry[];
  settings: SiteSettings;
}
