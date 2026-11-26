
"use client";

import { useEffect, useState } from "react";

export default function ReportDate({ date }: { date: string }) {
  const [formattedDate, setFormattedDate] = useState("—");

  useEffect(() => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      setFormattedDate("Unknown date");
      return;
    }

    setFormattedDate(
      new Intl.DateTimeFormat("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(parsedDate)
    );
  }, [date]);

  return <time dateTime={date}>{formattedDate}</time>;
}
