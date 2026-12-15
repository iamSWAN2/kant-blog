/**
 * Client Component로 정의
 */
"use client";

import { useState } from "react";

export default function LikeButton() {
  // 좋아요 상태
  const [likes, setLikes] = useState(0);
  // 클릭할 때 마다 상태(likes)를 변경하고 화면 갱신
  return <button onClick={() => setLikes(likes + 1)}>👍 {likes}</button>;
}
