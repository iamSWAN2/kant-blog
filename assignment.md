# [1일 과제] Supabase 회원 관리 (`kant-blog`)

> **원문**: [kant-nextjs_day3.html](https://fullstack-lectures.vercel.app/lectures/99_%EB%AF%B8%EB%8B%88%EA%B3%BC%EC%A0%9C/kant-nextjs_day3.html)  
> **목표**: 기존 `kant-blog` 프로젝트에 `public.members` 테이블 기반 **회원가입 · 목록 · 수정 · 삭제** 기능을 추가합니다.  
> **제출 기한**: 12월 16일(수) 21:00까지

---

## AI와 소통하는 방법 (작업 가이드)

이 문서는 작업 중 **작업 ID**로 빠르게 지시하고 리뷰하기 위한 기준 문서입니다.

- **단계별 요청 예시**: `"3-2 lib/members.ts 같이 구현하자"`, `"F2 검증 로직 리뷰해줘"`, `"C2 도전 과제 추가해줘"`, `"T1~T12 기준으로 코드 점검해줘"`
- **절대 건드리지 않는 범위**:
  - 기존 블로그 기능 (`/posts`, `lib/posts.ts`, `app/posts/*`, `components/PostForm.tsx`, `components/DeletePostForm.tsx`)
  - DB 연결 및 인증서 설정 (`lib/db.ts`, `.env.local`, `certs/supabase-ca.crt`)
- **참고 패턴 매핑** (현재 `kant-blog` 기존 코드 → 회원 기능):
  - 조회 함수: `lib/posts.ts` → `lib/members.ts`
  - 서버 액션: `app/posts/action.ts` → `app/members/actions.ts`
  - 공통 폼: `components/PostForm.tsx` → `components/MemberForm.tsx`
  - 삭제 폼: `components/DeletePostForm.tsx` → `components/DeleteMemberForm.tsx`
  - 로딩 UI: `app/posts/loading.tsx` → `app/members/loading.tsx`

---

## 현재 프로젝트 진행 현황 & 확인 포인트

> 문서 작성 시점(`kant-blog`) 기준 스냅샷입니다. 작업하면서 체크박스를 갱신해 사용합니다.

| 구분      | 권장 경로                         | 현재 상태          | 비고                                                              |
| :-------- | :-------------------------------- | :----------------- | :---------------------------------------------------------------- |
| 타입      | `lib/types.ts`                    | 수정됨 (확인 필요) | 현재 `export type Members`로 작성됨 — 과제 명세는 단수형 `Member` |
| 조회      | `lib/members.ts`                  | 미생성             | 현재 `lib/member.ts`(단수, 빈 파일)가 존재 → 이름 통일 권장       |
| 액션      | `app/members/actions.ts`          | 미생성             | `createMember`, `updateMember`, `deleteMember`                    |
| 목록      | `app/members/page.tsx`            | 빈 파일 생성됨     | F1 구현 예정                                                      |
| 로딩      | `app/members/loading.tsx`         | 미생성             | 대기 화면                                                         |
| 가입      | `app/members/new/page.tsx`        | 빈 파일 생성됨     | F2 구현 예정                                                      |
| 수정/삭제 | `app/members/[id]/edit/page.tsx`  | 빈 파일 생성됨     | F3, F4 구현 예정                                                  |
| 공통 폼   | `components/MemberForm.tsx`       | 미생성             | 가입/수정 겸용                                                    |
| 삭제 폼   | `components/DeleteMemberForm.tsx` | 미생성             | Client Component                                                  |
| 공통 메뉴 | `app/layout.tsx`                  | 미수정             | `소개` 링크 앞에 `회원`(`/members`) 추가 필요                     |

---

## 과제 개요 & 복습 포인트

- **형태**: 개인 과제 · 1일 (11장까지 완료한 `kant-blog` 기반)
- **기술 스택**: Next.js 16 App Router · TypeScript · Server Component · Server Action · `useActionState` · `pg`(Raw SQL) · Supabase PostgreSQL
- **복습 포인트**:
  - **회원 목록 (`05장`, `10장`)**: Server Component에서 `SELECT` 조회, `connection()`
  - **가입 · 수정 · 삭제 (`06~07장`, `11장`)**: `useActionState` · 검증 · `pending` · 파라미터 바인딩 · `revalidatePath` · `redirect`
  - **수정 페이지 (`03장`, `05장`)**: `[id]` 동적 세그먼트 · `loading.tsx` · `notFound()`
  - **새로 배우는 것 (`NEW`)**: DB `UNIQUE` 제약 조건 오류(`23505`) 감지 후 이메일 중복 안내 메시지 표시

### 완성할 화면

| 경로                 | 구분 | 화면             | 핵심 내용                                                           |
| :------------------- | :--: | :--------------- | :------------------------------------------------------------------ |
| `/members`           | 필수 | 회원 목록        | 번호 · 이메일 · 이름 · 가입일 표시 / 회원가입 링크, 각 행 수정 링크 |
| `/members/new`       | 필수 | 회원가입         | 이메일 · 이름 · 비밀번호 · 비밀번호 확인 / 성공 시 `/members` 이동  |
| `/members/[id]/edit` | 필수 | 회원 수정 · 삭제 | 기존 이메일 · 이름 채워진 수정 폼 / 같은 화면에 회원 삭제 버튼      |

---

## STEP 1 · 회원 테이블 만들기 (`S1`)

Supabase Dashboard → **SQL Editor** → **New query**에서 **한 번만** 실행합니다 (`posts` 테이블과 같은 프로젝트).

```sql
/*
 * 회원 테이블
 * - id: 자동 증가 기본 키
 * - email: 필수 · 중복 불가(UNIQUE) · @ 포함
 * - name: 필수 · 공백 제외 2~20자
 * - password: 비밀번호 (필수)
 * - created_at: 가입 시각(자동 입력)
 */
CREATE TABLE public.members (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE CHECK (position('@' in email) > 1),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 20),
  password text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Data API의 일반 사용자 접근을 허용하지 않습니다.
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.members FROM anon, authenticated;
```

확인 쿼리:

```sql
-- 생성한 테이블을 확인합니다. (처음에는 0행)
SELECT id, email, name, created_at FROM public.members ORDER BY id DESC;
```

| 컬럼         | 타입          | 제약 조건 / 규칙                                                |
| :----------- | :------------ | :-------------------------------------------------------------- |
| `id`         | `integer`     | 자동 증가 기본 키 (`GENERATED ALWAYS AS IDENTITY`)              |
| `email`      | `text`        | `NOT NULL` · `UNIQUE` · `@` 포함 (`position('@' in email) > 1`) |
| `name`       | `text`        | `NOT NULL` · 앞뒤 공백 제외 2~20자                              |
| `password`   | `text`        | `NOT NULL`                                                      |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` (가입 시각 자동 입력)                  |

- [ ] **S1**: SQL 실행 후 Table Editor에서 `members` 테이블과 5개 컬럼 확인

---

## STEP 2 · 기능 & 공통 요구사항

### 기능 요구사항 (필수)

#### `F1`. 회원 목록 · `/members` (`SELECT`)

- Server Component에서 `SELECT`로 조회
- 최신 가입 순(`id DESC`)으로 **번호 · 이메일 · 이름 · 가입일**을 `<table>`로 표시
- 회원이 없으면 `가입한 회원이 없습니다.` 표시
- `password`는 `SELECT`하지 않고 화면에도 표시하지 않음
- 상단에 회원가입 링크(`/members/new`), 각 행에 수정 링크(`/members/[id]/edit`)

#### `F2`. 회원가입 · `/members/new` (`INSERT`)

- 입력 필드: 이메일(`email`), 이름(`name`), 비밀번호(`password`), 비밀번호 확인(`passwordConfirm`)
- 빈 값과 비밀번호 확인 불일치를 서버에서 검사하고 메시지 반환
- 이미 가입된 이메일이면 중복 메시지(`이미 가입된 이메일입니다.`) 반환
- 성공 시 `revalidatePath("/members")` 후 `redirect("/members")`

#### `F3`. 회원 수정 · `/members/[id]/edit` (`UPDATE`)

- 기존 이메일 · 이름이 입력된 상태로 표시 (**비밀번호 입력란 없음**)
- 없는 번호나 잘못된 번호(`/members/abc/edit`, `/members/999999/edit`)는 `notFound()` 처리
- 다른 회원이 쓰는 이메일로 바꾸면 중복 메시지(`이미 가입된 이메일입니다.`) 반환
- 성공 시 `revalidatePath` 후 `/members`로 이동해 변경 내용 확인

#### `F4`. 회원 삭제 (`DELETE`)

- 수정 화면(`/members/[id]/edit`)의 삭제 버튼으로 `DELETE` 실행
- 삭제 폼은 별도 Client Component(`components/DeleteMemberForm.tsx`)로 분리 (`DeletePostForm` 참고)
- 처리 중(`pending`)에는 버튼 비활성화 및 `삭제 중...` 표시
- 성공 시 `/members`로 이동하여 목록에서 제거, 삭제한 회원의 수정 주소 재접속 시 `not-found` 화면

### 공통 요구사항 (필수)

- **`R1` Server Action 시그니처**:
  - `createMember`, `updateMember`, `deleteMember` 모두 `(_prev: string, formData: FormData): Promise<string>`
  - `redirect()`는 반드시 `try/catch` 바깥에서 호출
- **`R2` SQL & 안전성**:
  - 사용자 입력을 SQL 문자열에 직접 결합 금지 — 모든 값은 `$1`, `$2` … 와 값 배열로 바인딩
  - 회원 번호(`id`)는 서버에서 양의 정수인지 검사 (`isValidMemberId`)
  - `app/members/loading.tsx`로 대기 화면 제공
- **`R3` 공통 폼 재사용**:
  - `components/MemberForm.tsx` 하나를 가입/수정에 재사용 (`PostForm`과 같은 구조)
  - `member` prop이 없으면 가입 폼, 있으면 수정 폼
  - `pending` 중 버튼 비활성화 및 서버 응답 메시지 표시
- **`R4` 공통 메뉴**:
  - `app/layout.tsx`의 `nav`에서 `소개` 링크 앞에 `회원`(`/members`) 링크 추가
  - 기존 블로그 메뉴와 기능은 그대로 유지

---

## STEP 3 · 구현 순서와 힌트

### `3-1`. Member 타입 추가 (`lib/types.ts`)

`pg`는 `timestamptz` 컬럼을 JavaScript `Date`로 반환합니다. 비밀번호는 화면으로 보내지 않으므로 타입에 포함하지 않습니다.

```ts
// 회원 데이터의 형태 (비밀번호는 화면으로 보내지 않으므로 넣지 않습니다.)
export type Member = {
  id: number;
  email: string;
  name: string;
  created_at: Date;
};
```

### `3-2`. 조회 함수 (`lib/members.ts`)

- `lib/posts.ts`와 같은 구조로 `isValidMemberId()`, `getMembers()`, `getMember(id)` 구현
- `SELECT` 컬럼: `id, email, name, created_at`
- 조회 전 `await connection()` 호출

### `3-3`. 서버 액션 (`app/members/actions.ts`)

- 이메일 중복은 사전 `SELECT` 없이 `INSERT`/`UPDATE` 오류 코드 `23505`로 판별합니다.

```ts
import { DatabaseError } from "pg";

// UNIQUE 제약 조건 위반(같은 이메일이 이미 있음)인지 확인합니다.
function isDuplicateEmail(error: unknown): boolean {
  return error instanceof DatabaseError && error.code === "23505";
}

// createMember · updateMember의 catch 블록에서 사용합니다.
try {
  // INSERT 또는 UPDATE 실행
} catch (error) {
  if (isDuplicateEmail(error)) return "이미 가입된 이메일입니다.";
  console.error(error);
  return "회원가입에 실패했습니다.";
}
```

### `3-4`. 폼 컴포넌트 (`components/MemberForm.tsx`)

- `PostForm`처럼 `action`과 선택적 `member?: Member` prop을 받음 (`import type { Member } from "@/lib/types"`).
- 비밀번호 입력란은 가입(`!member`)일 때만 렌더링:

```tsx
{
  /* member가 없으면(가입) 비밀번호 입력란을 표시합니다. */
}
{
  !member && (
    <>
      <label>
        비밀번호
        <input type="password" name="password" required />
      </label>
      <label>
        비밀번호 확인
        <input type="password" name="passwordConfirm" required />
      </label>
    </>
  );
}
```

### `3-5`. 화면 · 삭제 폼 · 메뉴

- `app/members/page.tsx`: 목록을 `<table>`로 표시, 가입일은 `member.created_at.toLocaleDateString("ko-KR")`
- `app/members/new/page.tsx`: `<MemberForm action={createMember} />`
- `app/members/[id]/edit/page.tsx`: `getMember()` 조회 → 없으면 `notFound()`, 수정 폼 + `DeleteMemberForm` 함께 표시
- `components/DeleteMemberForm.tsx`: `DeletePostForm`과 같은 구조로 `deleteMember` 연결
- `app/members/loading.tsx`, `app/layout.tsx`의 `회원` 링크 추가

---

## STEP 4 · 테스트 체크리스트 (`T1`~`T12`)

- [ ] **T1**: `/members` 첫 접속 → `가입한 회원이 없습니다.` 표시
- [ ] **T2**: 회원가입 성공 → `/members`로 이동하고 목록에 표시
- [ ] **T3**: 같은 이메일로 다시 가입 → `이미 가입된 이메일입니다.`
- [ ] **T4**: 비밀번호와 비밀번호 확인을 다르게 입력 → 검증 메시지 표시
- [ ] **T5**: 수정 링크 → 기존 이메일 · 이름이 채워진 폼, 비밀번호 입력란 없음
- [ ] **T6**: 이메일 · 이름 수정 → 목록과 Table Editor에 반영
- [ ] **T7**: 다른 회원의 이메일로 수정 → `이미 가입된 이메일입니다.`
- [ ] **T8**: 회원 삭제 → 목록에서 사라지고, 그 회원의 수정 주소는 `not-found` 화면
- [ ] **T9**: `/members/abc/edit`, `/members/999999/edit` → `not-found` 화면
- [ ] **T10**: 이름에 `O'Reilly`처럼 작은따옴표 입력 → 오류 없이 저장
- [ ] **T11**: 목록 화면과 페이지 소스에 비밀번호가 보이지 않음
- [ ] **T12**: 기존 블로그 기능(`/posts` 목록 · 작성 · 수정 · 삭제)이 그대로 동작

---

## 도전 과제 (가산점, `C1`~`C5`)

- [ ] **`C1` 비밀번호 변경**: 수정 화면에 별도 폼 추가 → 현재 비밀번호를 `SELECT`로 읽어 비교 → 일치하면 새 비밀번호로 `UPDATE`
- [ ] **`C2` 회원 수 표시**: 목록 상단에 `전체 회원 N명` 표시 (`SELECT COUNT(*)::int AS count FROM public.members` — `bigint` 문자열 반환 방지를 위해 `::int` 변환)
- [ ] **`C3` 이름 · 이메일 검색**: `/members?q=홍` → `searchParams`를 `await`로 읽고 `WHERE name ILIKE $1 OR email ILIKE $1`에 `` `%${q}%` `` 바인딩
- [ ] **`C4` 삭제 전 확인**: `form`의 `onSubmit`에서 `confirm()` 호출, 취소 시 `event.preventDefault()`
- [ ] **`C5` 검증 실패 시 입력값 유지**: 서버 액션이 `{ message, values }` 객체를 반환하고 `input`의 `defaultValue`에 연결

---

## 막힐 때 확인하기 (FAQ)

| 증상                                       | 원인 및 해결                                                                                                                        |
| :----------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| `id`가 1부터 이어지지 않아요               | **정상입니다.** 실패한 `INSERT`(중복 이메일, 제약 위반)도 시퀀스 번호를 소비합니다.                                                 |
| 검증 메시지와 함께 입력값이 사라져요       | React 19 폼 기본 동작(07장). 값을 유지하려면 도전 과제 `C5` 참고.                                                                   |
| 중복인데 `회원가입에 실패했습니다.`가 떠요 | `catch`에서 `isDuplicateEmail(error)` (`23505`) 검사가 일반 오류 반환보다 먼저인지, `DatabaseError`를 `"pg"`에서 import했는지 확인. |
| `SELF_SIGNED_CERT_IN_CHAIN` 오류           | CA 인증서 설정(10장) 확인: `certs/supabase-ca.crt` 위치 및 `.env.local`의 `DATABASE_CA_PATH`.                                       |
| 수정 후 목록이 예전 값이에요               | `try/catch` 바깥에서 `revalidatePath("/members")` 호출 후 `redirect("/members")` 순서인지 확인.                                     |

---

## 제출 방법

- **GitHub 저장소**
  - `git status`에 `.env.local`이 없는지 확인 후 커밋
  - 비공개 저장소라면 강사 계정 초대
- **`README.md`**
  - 구현한 기능 체크 (필수 `F1`~`F4`, 도전 과제 `C1`~`C5`)
  - 어려웠던 점과 해결 방법 3줄 정리
