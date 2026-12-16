// 게시글 형태로 객체 타입선언
export type Post = {
  id: number;
  title: string;
  content: string;
};

// 회원 목록과 수정 화면에서 사용할 회원 한 명의 정보
export type Member = {
  id: number;
  email: string;
  name: string;
  created_at: Date;
};
