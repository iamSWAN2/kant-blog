import { getPost, getPosts } from "@/lib/posts";
import Link from "next/link";

export default async function PostsPage() {
  // await new Promise((resolve) => setTimeout(resolve, 1000));
  // 데이터 조회
  const posts = await getPosts();

  return (
    <div>
      <h1>게시글 목록</h1>
      {/* 결과가 없을 때 안내문구 표시*/}
      {posts.length === 0 && <p>게시글이 없습니다.</p>}
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/posts/${post.id}`}>{post.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
