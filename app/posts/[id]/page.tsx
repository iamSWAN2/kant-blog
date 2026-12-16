/**
 * /posts/2 => params id = 2
 */
import LikeButton from "@/components/LikeButton";
import { getPost } from "@/lib/posts";

export default async function PostsPage({ params }: PageProps<"/posts/[id]">) {
  const { id } = await params; // URL의 id값

  const post = await getPost(Number(id));
  // 임시로 오류 발생 id=500
  //   if (id === "500") throw new Error("오류 테스트");

  // DB에서 세부 데이터 Fatch 로직  실행
  return (
    <div>
      <h1>게시글 번호: {post.id}</h1>
      <p>{post.title}</p>
      <p>{post.content}</p>
      <LikeButton />
    </div>
  );
}
