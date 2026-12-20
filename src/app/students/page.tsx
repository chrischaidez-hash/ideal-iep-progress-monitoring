"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Student = { id: string; display_code: string; notes: string; assignmentCount: number };

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [displayCode, setDisplayCode] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ students: Student[] }>("/api/students");
    setStudents(data.students);
  }

  useEffect(() => {
    load().catch((err: Error) => setError(err.message));
  }, []);

  async function addStudent(event: React.FormEvent) {
    event.preventDefault();
    try {
      await api("/api/students", { method: "POST", body: JSON.stringify({ displayCode, notes }) });
      setDisplayCode("");
      setNotes("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add student.");
    }
  }

  return (
    <div>
      <section className="hero">
        <h1>Students</h1>
        <p className="lede">Open one profile for academic IEP goals and behavior data, using de-identified codes.</p>
        <p className="privacy">
          Use initials, a nickname, or a student code. Do not enter legal names, birthdates, addresses, or school identification numbers, especially if a link will be shared.
        </p>
      </section>

      <form className="panel filters" onSubmit={addStudent} style={{ marginTop: 16 }}>
        <label className="field">Student code
          <input value={displayCode} onChange={(event) => setDisplayCode(event.target.value)} placeholder="A.R. or Falcon-3" required />
        </label>
        <label className="field">Optional note
          <input value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Period 2 reading group" />
        </label>
        <button className="btn" type="submit">Add student</button>
      </form>
      {error && <p className="result-bad">{error}</p>}

      <div className="grid" style={{ marginTop: 16 }}>
        {students.map((student) => (
          <article className="card" key={student.id}>
            <h2>{student.display_code}</h2>
            <p>{student.notes || "No note"}</p>
            <p>{student.assignmentCount} assigned goal{student.assignmentCount === 1 ? "" : "s"}</p>
            <Link className="btn" href={`/students/${student.id}`}>Open profile</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
