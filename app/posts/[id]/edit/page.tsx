import PostForm from "@/components/PostForm";
import { getPost } from "@/lib/posts";
import { notFound } from "next/navigation";
import { updatePost } from "../../action";

export default async function EditPostPage({
  params,
}: PageProps<"/posts/[id]/edit">) {
  // URL 에서 게시글 번호 조회
  const { id } = await params;
  // 수정할 기존 게시글을 서버에서 조회
  const post = await getPost(Number(id));

  // 데이터가 없을 경우 Not-Found 호출
  if (!post) notFound();
  return (
    <>
      <h1>글 수정</h1>
      {/* 기존 글을 전달하고 수정 모드*/}
      <PostForm action={updatePost} post={post} />
    </>
  );
}
