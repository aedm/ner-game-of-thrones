import { useState } from "react";
import { validateEventInput } from "../lib/scoring";

interface CreateEventFormProps {
  onCreate: (input: { title: string; description: string }) => Promise<void>;
}

export function CreateEventForm({ onCreate }: CreateEventFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const validation = validateEventInput({ title, description });
    if (!validation.ok) {
      setError(validation.error);
      return;
    }
    setPending(true);
    try {
      await onCreate({ title, description });
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="create-event" onSubmit={handleSubmit} aria-label="Új esemény">
      <h3>Új esemény kiírása</h3>
      <label>
        Cím
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={140}
          required
          data-testid="event-title-input"
        />
      </label>
      <label>
        Leírás (opcionális)
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={1000}
          rows={3}
          data-testid="event-description-input"
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="primary"
        disabled={pending}
        data-testid="create-event-submit"
      >
        {pending ? "Létrehozás..." : "Esemény létrehozása"}
      </button>
    </form>
  );
}
