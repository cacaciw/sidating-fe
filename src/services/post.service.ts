import type { Post, PostRequest } from '@/interfaces/post.interface';
import { v4 as uuidv4 } from 'uuid';

const posts: Post[] = [
  {
    id: uuidv4(),
    userId: 'user1',
    imageUrl: 'https://plus.unsplash.com/premium_photo-1664116707664-012c2fd94fba?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    caption: 'Capek APAP, ayo naik gunung; #hiking #sunset #nature',
    createdAt: new Date('2024-01-15T10:30:00Z'),
    likes: ['user2', 'user3', 'user4']
  },
  {
    id: uuidv4(),
    userId: 'user2',
    imageUrl: 'https://images.unsplash.com/photo-1628258334105-2a0b3d6efee1?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    caption: 'Ngoding sampe pagi.',
    createdAt: new Date('2024-01-11T09:15:00Z'),
    likes: ['user1', 'user5']
  },
  {
    id: uuidv4(),
    userId: 'user3',
    imageUrl: 'https://images.unsplash.com/photo-1739416165665-59e44d86e33d?q=80&w=1035&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    caption: 'Delicious homemade pasta for dinner tonight! Cooking is such a therapeutic activity. Recipe in my bio!',
    createdAt: new Date('2024-01-13T19:45:00Z'),
    likes: ['user1', 'user2', 'user6']
  }
];

export class PostService {
  private static instance: PostService;

  public static getInstance(): PostService {
    if (!PostService.instance) {
      PostService.instance = new PostService();
    }
    return PostService.instance;
  }

  createPost(post: PostRequest): Post {
    const newPost: Post = {
      ...post,
      id: uuidv4(),
      createdAt: new Date(),
      likes: []
    };
    posts.push(newPost);
    return newPost;
  }

  getAllPosts(): Post[] {
    return posts;
  }

  getPost(id: string): Post | undefined {
    return posts.find(post => post.id === id);
  }

  deletePost(id: string): boolean {
    const index = posts.findIndex(post => post.id === id);
    if (index !== -1) {
      posts.splice(index, 1);
      return true;
    }
    return false;
  }

  updatePost(id: string, updatedPost: Partial<PostRequest>): Post | undefined {
    const post = this.getPost(id);
    if (post) {
      Object.assign(post, updatedPost);
      return post;
    }
    return undefined;
  }

  likePost(id: string, userId: string): boolean {
    const post = this.getPost(id);
    if (!post) return false;

    const likeIndex = post.likes.indexOf(userId);
    if (likeIndex === -1) {
      post.likes.push(userId);
      return true;
    } else {
      post.likes.splice(likeIndex, 1);
      return true;
    }
  }

  filter(user: string, sort: string): Post[] {
    return posts.filter(post => post.userId === user).sort((a, b) => {
      return sort === 'asc' ? a.createdAt.getTime() - b.createdAt.getTime() : b.createdAt.getTime() - a.createdAt.getTime();
    });
  }

  sortPosts(sort: string): Post[] {
    return [...posts].sort((a, b) => {
      return sort === 'asc' ? a.createdAt.getTime() - b.createdAt.getTime() : b.createdAt.getTime() - a.createdAt.getTime();
    });
  }
}

export const postService = PostService.getInstance();
