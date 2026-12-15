import PostForm from "@/components/PostForm";
import { createPost } from "@/app/posts/action";

export default function NewPostPage() {
  return (
    <>
      <h1>글 작성</h1>
      <PostForm action={createPost} /> {/** ? 이 문장 뭔지 */}
    </>
  );
}
