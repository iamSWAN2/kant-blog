// 왜 ts로 만들지 ?

"use server"; // ?이건 왜 또 client가 아니지 ?

/**
 * useActionState에 연결하는 서버 전용 함수
 * _prev : 이전 결과 메시지, _ 데이터가 없을을 표시하는 관례
 * formData : 넘어온 폼 데이터
 */

// ? 함수 로직 및 플로우 어떻게 되는거지 ?
export async function createPost(
  _prev: string,
  formData: FormData,
): Promise<string> {
  // 테스트용
  await new Promise<void>((resolve) => setTimeout(resolve, 2000));

  // 클라이언트로 부터 전송 받은 데이터
  const title = String(formData.get("title")).trim();
  const content = String(formData.get("content") || "").trim();

  // 제목, 내용 확인
  if (!title || !content) {
    return "제목과 내용을 입력하세요.";
  }
  console.log(title, content);
  // DB Insert 로직
  return "서버전송 완료";
}
