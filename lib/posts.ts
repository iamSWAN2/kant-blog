// 게시글 형태로 객체 타입선언
export type Post = {
  id: number;
  title: string;
  content: string;
};

// TODO: DB로 전환
// 샘플 데이터
const posts: Post[] = [
  {
    id: 1,
    title: "React 기초 강의 - 10강",
    content: "React.js Typescript로 학습시작",
  },
  {
    id: 2,
    title: "Next.js 초보 강의",
    content: "Next.js 학습시작, 프론트엔드 + 백엔드 프레임 워크",
  },
  {
    id: 3,
    title: "Javascript 초보 강의",
    content: "Next.js 학습시작, 프론트엔드 + 백엔드 프레임 워크",
  },
];

export async function getPosts() {
  return posts;
}

// 특정 id의 데이터 반환
export async function getPost(id: number) {
  return posts.find((post) => post.id === id);
}
