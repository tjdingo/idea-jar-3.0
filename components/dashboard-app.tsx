"use client";

import { useEffect, useMemo, useState } from "react";

type Jar = {
  id: string;
  name: string;
  description: string | null;
  inviteToken: string;
};

type Idea = {
  id: string;
  title: string;
  category: string | null;
  location: string | null;
  notes: string | null;
};

type Event = {
  id: string;
  title: string;
  status: string;
  rating: number | null;
  completionNotes: string | null;
};

type Thread = {
  id: string;
  title: string;
};

type Message = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  normalizedPayload: unknown;
};

type SavedItem = {
  id: string;
  type: "place" | "link";
  title: string;
  url: string | null;
  address: string | null;
};

type Profile = {
  id: string;
  displayName: string;
  homeLocation: string | null;
  email: string;
};

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const isFormData = init?.body instanceof FormData;
  const response = await fetch(path, {
    ...init,
    headers: isFormData
      ? (init?.headers ?? {})
      : {
          "Content-Type": "application/json",
          ...(init?.headers ?? {}),
        },
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(`${body?.error?.message ?? "Request failed"} (trace: ${body?.error?.traceId ?? "n/a"})`);
  }
  return body;
}

export function DashboardApp() {
  const [error, setError] = useState<string | null>(null);
  const [jars, setJars] = useState<Jar[]>([]);
  const [activeJarId, setActiveJarId] = useState<string>("");
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);

  const activeJar = useMemo(() => jars.find((jar) => jar.id === activeJarId) ?? null, [jars, activeJarId]);

  async function refreshJars() {
    const result = await api<{ jars: Jar[] }>("/api/jars");
    setJars(result.jars);
    if (!activeJarId && result.jars[0]) {
      setActiveJarId(result.jars[0].id);
    }
  }

  async function refreshJarData(jarId: string) {
    const [ideasRes, eventsRes] = await Promise.all([
      api<{ ideas: Idea[] }>(`/api/ideas?jarId=${jarId}`),
      api<{ events: Event[] }>(`/api/events?jarId=${jarId}`),
    ]);
    setIdeas(ideasRes.ideas);
    setEvents(eventsRes.events);
  }

  async function refreshAssistant() {
    const threadRes = await api<{ threads: Thread[] }>("/api/assistant/threads");
    setThreads(threadRes.threads);
    if (!activeThreadId && threadRes.threads[0]) {
      setActiveThreadId(threadRes.threads[0].id);
    }
    const savedRes = await api<{ items: SavedItem[] }>("/api/assistant/saved-items");
    setSavedItems(savedRes.items);
  }

  async function refreshProfile() {
    const profileRes = await api<{ profile: Profile }>("/api/profile");
    setProfile(profileRes.profile);
  }

  useEffect(() => {
    void (async () => {
      try {
        await Promise.all([refreshJars(), refreshAssistant()]);
        await refreshProfile();
      } catch (e) {
        setError(String(e));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeJarId) {
      return;
    }
    void refreshJarData(activeJarId).catch((e) => setError(String(e)));
  }, [activeJarId]);

  useEffect(() => {
    if (!activeThreadId) {
      return;
    }
    void api<{ messages: Message[] }>(`/api/assistant/threads/${activeThreadId}/messages`)
      .then((res) => setMessages(res.messages))
      .catch((e) => setError(String(e)));
  }, [activeThreadId]);

  async function onCreateJar(formData: FormData) {
    setError(null);
    try {
      await api("/api/jars", {
        method: "POST",
        body: JSON.stringify({
          name: String(formData.get("name") ?? ""),
          description: String(formData.get("description") ?? ""),
        }),
      });
      await refreshJars();
    } catch (e) {
      setError(String(e));
    }
  }

  async function onUpdateProfile(formData: FormData) {
    setError(null);
    try {
      const updated = await api<{ profile: Profile }>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          displayName: String(formData.get("displayName") ?? ""),
          homeLocation: String(formData.get("homeLocation") ?? ""),
        }),
      });
      setProfile(updated.profile);
    } catch (e) {
      setError(String(e));
    }
  }

  async function onCreateIdea(formData: FormData) {
    if (!activeJarId) return;
    setError(null);
    try {
      await api("/api/ideas", {
        method: "POST",
        body: JSON.stringify({
          jarId: activeJarId,
          title: String(formData.get("title") ?? ""),
          category: String(formData.get("category") ?? ""),
          location: String(formData.get("location") ?? ""),
          notes: String(formData.get("notes") ?? ""),
        }),
      });
      await refreshJarData(activeJarId);
    } catch (e) {
      setError(String(e));
    }
  }

  async function onJoinJar(formData: FormData) {
    setError(null);
    try {
      await api("/api/jars/join", {
        method: "POST",
        body: JSON.stringify({ token: String(formData.get("token") ?? "") }),
      });
      await refreshJars();
    } catch (e) {
      setError(String(e));
    }
  }

  async function onGenerateEvent(formData: FormData) {
    if (!activeJarId) return;
    const selectedIdeaIds = formData.getAll("ideaIds").map(String);
    if (!selectedIdeaIds.length) {
      setError("Select at least one idea.");
      return;
    }
    setError(null);
    try {
      await api("/api/events", {
        method: "POST",
        body: JSON.stringify({
          jarId: activeJarId,
          ideaIds: selectedIdeaIds,
          title: String(formData.get("title") || "Planned event"),
          scheduledFor: new Date(String(formData.get("scheduledFor") || new Date().toISOString())).toISOString(),
        }),
      });
      await refreshJarData(activeJarId);
    } catch (e) {
      setError(String(e));
    }
  }

  async function onCompleteEvent(eventId: string, archiveAsMemory: boolean) {
    setError(null);
    try {
      await api(`/api/events/${eventId}/complete`, {
        method: "POST",
        body: JSON.stringify({
          rating: 4,
          completionNotes: archiveAsMemory ? "Great memory." : "Throwing back in for later.",
          archiveAsMemory,
        }),
      });
      if (activeJarId) {
        await refreshJarData(activeJarId);
      }
    } catch (e) {
      setError(String(e));
    }
  }

  async function onCreateThread(formData: FormData) {
    setError(null);
    try {
      await api("/api/assistant/threads", {
        method: "POST",
        body: JSON.stringify({ title: String(formData.get("title") ?? "") }),
      });
      await refreshAssistant();
    } catch (e) {
      setError(String(e));
    }
  }

  async function onRenameThread(formData: FormData) {
    if (!activeThreadId) return;
    setError(null);
    try {
      await api(`/api/assistant/threads/${activeThreadId}`, {
        method: "PATCH",
        body: JSON.stringify({ title: String(formData.get("title") ?? "") }),
      });
      await refreshAssistant();
    } catch (e) {
      setError(String(e));
    }
  }

  async function onSendMessage(formData: FormData) {
    if (!activeThreadId) return;
    setError(null);
    try {
      await api("/api/assistant/messages", {
        method: "POST",
        body: JSON.stringify({
          threadId: activeThreadId,
          message: String(formData.get("message") ?? ""),
        }),
      });
      const [messagesRes, savedRes] = await Promise.all([
        api<{ messages: Message[] }>(`/api/assistant/threads/${activeThreadId}/messages`),
        api<{ items: SavedItem[] }>("/api/assistant/saved-items"),
      ]);
      setMessages(messagesRes.messages);
      setSavedItems(savedRes.items);
    } catch (e) {
      setError(String(e));
    }
  }

  async function onSaveLatestAssistantResult() {
    const latest = [...messages].reverse().find((message) => message.role === "assistant");
    if (!latest?.normalizedPayload || typeof latest.normalizedPayload !== "object") {
      setError("No assistant result to save yet.");
      return;
    }

    const payload = latest.normalizedPayload as {
      places?: Array<{ id: string; name: string; address?: string; link?: string }>;
      links?: Array<{ id: string; title: string; url: string }>;
    };

    const firstPlace = payload.places?.[0];
    const firstLink = payload.links?.[0];

    const body = firstPlace
      ? {
          threadId: activeThreadId,
          type: "place",
          title: firstPlace.name,
          address: firstPlace.address,
          url: firstPlace.link ?? null,
          payload: firstPlace,
        }
      : firstLink
        ? {
            threadId: activeThreadId,
            type: "link",
            title: firstLink.title,
            url: firstLink.url,
            payload: firstLink,
          }
        : null;

    if (!body) {
      setError("Assistant did not return places or links to save.");
      return;
    }

    setError(null);
    try {
      await api("/api/assistant/saved-items", {
        method: "POST",
        body: JSON.stringify(body),
      });
      const savedRes = await api<{ items: SavedItem[] }>("/api/assistant/saved-items");
      setSavedItems(savedRes.items);
    } catch (e) {
      setError(String(e));
    }
  }

  async function onUploadPhoto(eventId: string, formData: FormData) {
    const file = formData.get("photo");
    if (!(file instanceof File)) {
      setError("Choose a photo file before upload.");
      return;
    }

    setError(null);
    const payload = new FormData();
    payload.set("file", file);

    try {
      await api(`/api/events/${eventId}/photos`, {
        method: "POST",
        body: payload,
      });
      if (activeJarId) {
        await refreshJarData(activeJarId);
      }
    } catch (e) {
      setError(String(e));
    }
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-8">
      <h1 className="text-3xl font-semibold">Idea Jar Dashboard</h1>
      {error ? <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      <section className="rounded border p-4">
        <h2 className="text-xl font-medium">Profile</h2>
        <form action={onUpdateProfile} className="mt-3 flex flex-wrap items-center gap-2">
          <input
            name="displayName"
            placeholder="Display name"
            defaultValue={profile?.displayName ?? ""}
            className="rounded border px-2 py-1"
          />
          <input
            name="homeLocation"
            placeholder="Home location (optional)"
            defaultValue={profile?.homeLocation ?? ""}
            className="rounded border px-2 py-1"
          />
          <button type="submit" className="rounded border px-3 py-1">
            Save profile
          </button>
        </form>
      </section>

      <section className="rounded border p-4">
        <h2 className="text-xl font-medium">Jars</h2>
        <form
          action={onCreateJar}
          className="mt-3 flex flex-wrap items-center gap-2"
        >
          <input name="name" placeholder="Jar name" className="rounded border px-2 py-1" />
          <input name="description" placeholder="Description" className="rounded border px-2 py-1" />
          <button type="submit" className="rounded bg-black px-3 py-1 text-white">
            Create jar
          </button>
        </form>
        <form action={onJoinJar} className="mt-3 flex flex-wrap items-center gap-2">
          <input name="token" placeholder="Invite token" className="rounded border px-2 py-1" />
          <button type="submit" className="rounded border px-3 py-1">
            Join jar by token
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {jars.map((jar) => (
            <button
              key={jar.id}
              onClick={() => setActiveJarId(jar.id)}
              className={`rounded border px-3 py-1 ${jar.id === activeJarId ? "bg-black text-white" : ""}`}
            >
              {jar.name}
            </button>
          ))}
        </div>
        {activeJar ? (
          <p className="mt-2 text-sm text-zinc-600">
            Invite link token: <code>{activeJar.inviteToken}</code>
          </p>
        ) : null}
      </section>

      <section className="rounded border p-4">
        <h2 className="text-xl font-medium">Ideas</h2>
        <form action={onCreateIdea} className="mt-3 flex flex-wrap gap-2">
          <input name="title" placeholder="Idea title" className="rounded border px-2 py-1" />
          <input name="category" placeholder="Category" className="rounded border px-2 py-1" />
          <input name="location" placeholder="Location" className="rounded border px-2 py-1" />
          <input name="notes" placeholder="Notes" className="rounded border px-2 py-1" />
          <button type="submit" className="rounded bg-black px-3 py-1 text-white">
            Add idea
          </button>
        </form>
        <ul className="mt-3 list-disc pl-5 text-sm">
          {ideas.map((idea) => (
            <li key={idea.id}>
              {idea.title}
              {idea.category ? ` · ${idea.category}` : ""}
              {idea.location ? ` · ${idea.location}` : ""}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded border p-4">
        <h2 className="text-xl font-medium">Events</h2>
        <form action={onGenerateEvent} className="mt-3 flex flex-col gap-2">
          <div className="flex flex-wrap gap-3">
            <input name="title" placeholder="Event title" className="rounded border px-2 py-1" />
            <input
              type="datetime-local"
              name="scheduledFor"
              className="rounded border px-2 py-1"
              defaultValue={new Date().toISOString().slice(0, 16)}
            />
          </div>
          <div className="flex flex-wrap gap-4">
            {ideas.map((idea) => (
              <label key={idea.id} className="text-sm">
                <input type="checkbox" name="ideaIds" value={idea.id} className="mr-1" />
                {idea.title}
              </label>
            ))}
          </div>
          <button type="submit" className="w-fit rounded bg-black px-3 py-1 text-white">
            Shake jar / create event
          </button>
        </form>
        <div className="mt-3 space-y-2">
          {events.map((event) => (
            <div key={event.id} className="rounded border p-3 text-sm">
              <p className="font-medium">
                {event.title} · {event.status}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => onCompleteEvent(event.id, true)}
                  className="rounded border px-2 py-1"
                >
                  Complete + archive
                </button>
                <button
                  onClick={() => onCompleteEvent(event.id, false)}
                  className="rounded border px-2 py-1"
                >
                  Complete + throw back
                </button>
              </div>
              <form action={(fd) => onUploadPhoto(event.id, fd)} className="mt-2 flex items-center gap-2">
                <input type="file" name="photo" accept="image/*" className="text-xs" />
                <button type="submit" className="rounded border px-2 py-1">
                  Upload memory photo
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded border p-4">
        <h2 className="text-xl font-medium">Assistant</h2>
        <form action={onCreateThread} className="mt-3 flex gap-2">
          <input name="title" placeholder="Thread title" className="rounded border px-2 py-1" />
          <button type="submit" className="rounded bg-black px-3 py-1 text-white">
            New thread
          </button>
        </form>
        <form action={onRenameThread} className="mt-2 flex gap-2">
          <input name="title" placeholder="Rename active thread" className="rounded border px-2 py-1" />
          <button type="submit" className="rounded border px-3 py-1">
            Rename active thread
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {threads.map((thread) => (
            <button
              key={thread.id}
              onClick={() => setActiveThreadId(thread.id)}
              className={`rounded border px-3 py-1 ${thread.id === activeThreadId ? "bg-black text-white" : ""}`}
            >
              {thread.title}
            </button>
          ))}
        </div>
        <form action={onSendMessage} className="mt-3 flex gap-2">
          <input
            name="message"
            placeholder="What should we do this weekend?"
            className="w-full rounded border px-2 py-1"
          />
          <button type="submit" className="rounded bg-black px-3 py-1 text-white">
            Send
          </button>
        </form>
        <button onClick={onSaveLatestAssistantResult} className="mt-2 rounded border px-3 py-1 text-sm">
          Save first result from latest assistant reply
        </button>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="rounded border p-3">
            <h3 className="font-medium">Messages</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {messages.map((message) => (
                <li key={message.id}>
                  <strong>{message.role}:</strong> {message.content}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded border p-3">
            <h3 className="font-medium">Saved items</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {savedItems.map((item) => (
                <li key={item.id}>
                  {item.type}: {item.title} {item.url ? <a href={item.url}>({item.url})</a> : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
