export interface Post {
  id: string;
  userId: string;
  userName?: string; // Optional: nama user yang membuat post
  imageUrl: string;
  caption: string;
  createdAt: Date;
  likes: string[];
}

export interface PostRequest {
  imageUrl: string;
  caption: string;
}
