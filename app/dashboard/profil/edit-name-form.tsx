"use client";

import { useState } from "react";
import { updateDisplayName } from "@/app/actions/workout";
import styles from "./profil.module.css";

interface EditNameFormProps {
  currentName: string;
}

export function EditNameForm({ currentName }: EditNameFormProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentName);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await updateDisplayName(name.trim());
      setIsEditing(false);
    } catch (err: any) {
      setError(err?.message || "Gagal memperbarui nama");
    } finally {
      setLoading(false);
    }
  };

  if (!isEditing) {
    return (
      <button
        onClick={() => setIsEditing(true)}
        className={styles.editBtn}
        type="button"
      >
        Ubah Nama
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={styles.editForm}>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className={styles.editInput}
        placeholder="Nama Tampilan"
        disabled={loading}
        required
      />
      <div className={styles.editFormActions}>
        <button
          type="button"
          onClick={() => {
            setName(currentName);
            setIsEditing(false);
            setError(null);
          }}
          className={styles.cancelBtn}
          disabled={loading}
        >
          Batal
        </button>
        <button
          type="submit"
          className={styles.saveBtn}
          disabled={loading || name.trim() === currentName}
        >
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
      {error && <p className={styles.errorMsg}>{error}</p>}
    </form>
  );
}
