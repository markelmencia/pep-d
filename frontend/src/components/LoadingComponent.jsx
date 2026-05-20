import { useEffect, useState } from "react";


export default function LoadingComponent() {
  const [dots, setDots] = useState(".")

  useEffect(() => {
    const states = [".", "..", "..."];
    let index = 0;

    const interval = setInterval(() => {
      index = (index + 1) % states.length;
      setDots(states[index]);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div></div>
  );
}