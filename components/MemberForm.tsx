"use client";
export default function MemberForm() {
  return (
    <form action="">
      <label htmlFor="">
        email<input name="email" required></input>
      </label>
      <label htmlFor="">
        name<input name="name" required></input>
      </label>
      <label htmlFor="">
        password<input name="password" required></input>
      </label>
      <label htmlFor="">
        passwordConfirm<input name="passwordConfirm" required></input>
      </label>
    </form>
  );
}
