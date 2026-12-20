"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Student = { id: string; display_code: string };

export default function ReportsIndexPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ students: Student[] }>("/api/students")
      .then((data) => setStudents(data.students))
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>IEP Meeting Reports</h1>
        <p className="lede">Print or export academic goals, behavior data, or both together for one student.</p>
      </section>
      {error && <p className="result-bad">{error}</p>}
      <div className="grid" style={{ marginTop: 16 }}>
        {students.map((student) => (
          <article className="card" key={student.id}>
            <h2>{student.display_code}</h2>
            <div className="actions">
              <Link className="btn" href={`/reports/student/${student.id}?scope=both`}>Both together</Link>
              <Link className="btn secondary" href={`/reports/student/${student.id}?scope=academic`}>Academic goals</Link>
              <Link className="btn secondary" href={`/reports/student/${student.id}?scope=behavior`}>Behavior data</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
