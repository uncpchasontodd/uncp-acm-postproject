"use client";
import { useEffect, useState, type ReactNode } from "react";
import {
  BookOpen,
  Bookmark,
  Braces,
  CalendarDays,
  Check,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  GitBranch,
  GraduationCap,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  BriefcaseBusiness,
} from "lucide-react";
import {
  departmentUrl,
  events,
  resources,
  eventDate,
  type ChapterEvent,
} from "../lib/content";
import { AuthPage, ProfileForm, type Member, api } from "./member-forms";
type Dashboard = { rsvps: string[]; bookmarks: string[] };
const titles: Record<string, string> = {
  "/": "Build Together",
  "/about": "Our Chapter",
  "/events": "Events",
  "/resources": "Resources",
  "/join": "Join the Community",
  "/login": "Member Sign In",
  "/dashboard": "Member Dashboard",
};
function Tag({ children }: { children: ReactNode }) {
  return <span className="tag">{children}</span>;
}
function Intro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-intro">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children && <p className="section-description">{children}</p>}
    </div>
  );
}
function EventArt({ variant }: { variant: string }) {
  return (
    <div className={`event-art art-${variant}`} aria-hidden="true">
      {variant === "web" ? (
        <>
          <span className="art-browser">
            <i />
            <i />
            <i />
            <b>&lt;/&gt;</b>
          </span>
          <span className="art-asterisk">✳</span>
        </>
      ) : variant === "career" ? (
        <>
          <div className="art-steps">
            <i />
            <i />
            <i />
          </div>
          <Sparkles className="art-spark" />
        </>
      ) : variant === "build" ? (
        <>
          <Braces className="art-braces" />
          <span className="art-plus">+</span>
          <span className="art-small">make it happen.</span>
        </>
      ) : (
        <>
          <div className="art-people">
            <i />
            <i />
            <i />
          </div>
          <span className="art-small">find your people.</span>
        </>
      )}
    </div>
  );
}
function CalendarLabel({ event }: { event: ChapterEvent }) {
  return (
    <div className="calendar-label">
      <CalendarDays size={14} />
      <span>
        {eventDate(event.date, {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </span>
      <span>·</span>
      <span>
        {eventDate(event.date, { hour: "numeric", minute: "2-digit" })} ET
      </span>
    </div>
  );
}

export default function ChapterApp({ path }: { path: string }) {
  const [member, setMember] = useState<Member | null>(null),
    [csrf, setCsrf] = useState(""),
    [ready, setReady] = useState(false),
    [menuOpen, setMenuOpen] = useState(false),
    [data, setData] = useState<Dashboard>({ rsvps: [], bookmarks: [] }),
    [error, setError] = useState(""),
    [toast, setToast] = useState(""),
    [pending, setPending] = useState(""),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("All");
  const event = events.find((e) => path === `/events/${e.id}`);
  useEffect(() => {
    document.title = `${event?.title || titles[path] || "Page Not Found"} | UNCP ACM`;
    let active = true;
    api<{ member: Member | null; csrf: string }>("/api/session")
      .then(async (result) => {
        if (!active) return;
        setMember(result.member);
        setCsrf(result.csrf || "");
        if (result.member) {
          const saved = await api<Dashboard>("/api/dashboard");
          if (active) setData(saved);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [path, event?.title]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  const mutate = <T,>(url: string, method: string, body: unknown = {}) =>
    api<T>(url, {
      method,
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
      body: JSON.stringify(body),
    });
  async function toggleSave(kind: "rsvps" | "bookmarks", id: string) {
    if (!ready) return;
    if (!member) {
      window.location.assign(`/login?next=${encodeURIComponent(path)}`);
      return;
    }
    const saved = data[kind].includes(id);
    setPending(id);
    setError("");
    try {
      await mutate(`/api/${kind}/${id}`, saved ? "DELETE" : "POST");
      setData((prev) => ({
        ...prev,
        [kind]: saved
          ? prev[kind].filter((v) => v !== id)
          : [...prev[kind], id],
      }));
      setToast(
        kind === "rsvps"
          ? saved
            ? "Your RSVP was canceled."
            : "Your sample event is saved in your dashboard."
          : saved
            ? "Resource removed from your saved list."
            : "Resource saved to your dashboard.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending("");
    }
  }
  async function logout() {
    setPending("logout");
    setError("");
    try {
      await mutate("/api/logout", "POST");
      window.location.assign("/login?signedout=1");
    } catch (e) {
      setError((e as Error).message);
      setPending("");
    }
  }
  function Rsvp({
    item,
    full = false,
  }: {
    item: ChapterEvent;
    full?: boolean;
  }) {
    const saved = data.rsvps.includes(item.id);
    return (
      <button
        className={`button ${full ? "button-gold" : "button-light"} ${saved ? "is-saved" : ""}`}
        onClick={() => toggleSave("rsvps", item.id)}
        disabled={!ready || pending === item.id}
        aria-label={`${saved ? "Cancel RSVP" : "RSVP"} for ${item.title}`}
      >
        {pending === item.id ? (
          <LoaderCircle size={16} className="spin" />
        ) : saved ? (
          <Check size={16} />
        ) : (
          <CalendarDays size={16} />
        )}{" "}
        {saved
          ? "Going · Cancel RSVP"
          : member
            ? "RSVP to this event"
            : "Sign in to RSVP"}
      </button>
    );
  }
  function EventCard({ item }: { item: ChapterEvent }) {
    return (
      <article className="event-card">
        <a
          className="event-image-link"
          href={`/events/${item.id}`}
          aria-label={`View ${item.title}`}
        >
          <EventArt variant={item.art} />
          <span className="art-category">{item.category}</span>
        </a>
        <div className="event-card-body">
          <CalendarLabel event={item} />
          <h3>
            <a href={`/events/${item.id}`}>{item.title}</a>
          </h3>
          <p>{item.description}</p>
          <div className="card-bottom">
            <span className="level">
              <Users size={15} />
              {item.level}
            </span>
            <Rsvp item={item} />
          </div>
        </div>
      </article>
    );
  }
  const clearFilters = () => {
    setSearch("");
    setFilter("All");
  };
  function renderFilters({
    values,
    label,
  }: {
    values: string[];
    label: string;
  }) {
    return (
      <div className="filter-bar">
        <div className="filter-tabs" aria-label={`Filter ${label} by category`}>
          {values.map((value) => (
            <button
              key={value}
              aria-pressed={filter === value}
              className={filter === value ? "active" : ""}
              onClick={() => setFilter(value)}
            >
              {value === "All" ? `All ${label}` : value}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={18} />
          <input
            aria-label={`Search ${label}`}
            placeholder={`Search ${label}…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
    );
  }
  const emptyResults = (
    <div className="empty-state">
      <Search size={32} />
      <h2>Nothing found just yet.</h2>
      <p>Try a different search or select another category.</p>
      <button className="button button-dark" onClick={clearFilters}>
        Clear filters
      </button>
    </div>
  );
  let content: ReactNode;
  if (path === "/")
    content = (
      <>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="gold-line" />
                CURIOUS MINDS. SHARED POSSIBILITIES.
              </p>
              <h1>
                Great things
                <br />
                start with
                <br />
                <span>“what if?”</span>
              </h1>
              <p className="hero-description">
                Your ideas. Your people. Your next chapter.
                <br />
                Explore computing and build something together at UNC Pembroke.
              </p>
              <div className="hero-buttons">
                <a
                  className="button button-gold"
                  href={member ? "/dashboard" : "/join"}
                >
                  {member ? "Your member dashboard" : "Find your community"}
                </a>
                <a className="button button-outline" href="/events">
                  Explore events
                </a>
              </div>
              <div className="hero-note">
                <div className="mini-icons">
                  <Code2 size={17} />
                  <Users size={17} />
                  <Sparkles size={17} />
                </div>
                <span>All majors. All experience levels. One community.</span>
              </div>
            </div>
            <div
              className="hero-visual"
              aria-label="Illustration of a community-focused JavaScript project"
            >
              <div className="visual-grid" />
              <div className="gold-orbit" />
              <div className="hero-sticker">
                <Sparkles size={21} />
                <span>
                  BETTER
                  <br />
                  <strong>TOGETHER.</strong>
                </span>
              </div>
              <div className="code-window">
                <div className="window-top">
                  <div className="window-dots">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>hello-community.js</span>
                  <Code2 size={16} />
                </div>
                <div className="code-lines">
                  <div>
                    <i>1</i>
                    <code>
                      <em>const</em> yourNextChapter = &#123;
                    </code>
                  </div>
                  <div>
                    <i>2</i>
                    <code>
                      {" "}
                      community: <b>"UNCP ACM"</b>,
                    </code>
                  </div>
                  <div>
                    <i>3</i>
                    <code>
                      {" "}
                      curiosity: <b>Infinity</b>,
                    </code>
                  </div>
                  <div>
                    <i>4</i>
                    <code>
                      {" "}
                      experience: <b>"any level"</b>,
                    </code>
                  </div>
                  <div>
                    <i>5</i>
                    <code> possibilities: [</code>
                  </div>
                  <div>
                    <i>6</i>
                    <code>
                      {" "}
                      <b>"learn"</b>, <b>"connect"</b>, <b>"create"</b>
                    </code>
                  </div>
                  <div>
                    <i>7</i>
                    <code> ]</code>
                  </div>
                  <div>
                    <i>8</i>
                    <code>&#125;;</code>
                  </div>
                  <div className="code-comment">
                    <i>9</i>
                    <code>// Your next commit starts here.</code>
                  </div>
                </div>
                <div className="window-status">
                  <span>
                    <GitBranch size={13} />
                    main
                  </span>
                  <span>
                    <Check size={13} />
                    Ready to build
                  </span>
                </div>
              </div>
              <div className="visual-caption">
                <span className="caption-bracket">&#123; &#125;</span>
                <span>
                  A LITTLE CURIOSITY.
                  <br />A LOT OF POSSIBILITY.
                </span>
                <span className="caption-coordinate">PEMBROKE, NC</span>
              </div>
            </div>
          </div>
        </section>
        <div className="mission-strip">
          <div className="container">
            <span>
              <Code2 />
              Learn by doing
            </span>
            <span>
              <Users />
              Find your people
            </span>
            <span>
              <GitBranch />
              Build what’s next
            </span>
            <span>
              <GraduationCap />
              Grow beyond the classroom
            </span>
          </div>
        </div>
        <section className="section container home-about">
          <div>
            <p className="eyebrow">A PLACE FOR YOUR CURIOSITY</p>
            <h2>
              You don’t have to
              <br />
              figure it out alone.
            </h2>
          </div>
          <div>
            <p className="large-copy">
              We’re a community of students who share an interest in computers
              and technology. From a first line of code to your next big
              project, there’s room for you here.
            </p>
            <p>
              Collaborate on coding challenges, practice interviews, explore
              robotics, and connect through computing.
            </p>
            <a className="text-link" href="/about">
              Get to know the chapter
            </a>
          </div>
        </section>
        <section className="section section-soft">
          <div className="container">
            <div className="section-heading-row">
              <Intro
                eyebrow="GET INVOLVED"
                title="Make room for something new."
              />
              <a className="button button-outline" href="/events">
                View all events
              </a>
            </div>
            <p className="demo-note">
              <CalendarDays size={16} />A preview of what’s possible. These are
              sample events for this website project.
            </p>
            <div className="event-grid">
              {events.slice(0, 3).map((item) => (
                <EventCard item={item} key={item.id} />
              ))}
            </div>
          </div>
        </section>
        <section className="section container">
          <div className="join-banner">
            <div>
              <p className="eyebrow">YOUR NEXT CHAPTER</p>
              <h2>
                Bring your curiosity.
                <br />
                We’ll bring the community.
              </h2>
              <p>Start with a website account and make this space your own.</p>
            </div>
            <a
              className="button button-gold"
              href={member ? "/dashboard" : "/join"}
            >
              {member ? "Open your dashboard" : "Join the community"}
            </a>
            <span className="banner-symbol" aria-hidden="true">
              ✳
            </span>
          </div>
        </section>
      </>
    );
  else if (path === "/about")
    content = (
      <>
        <section className="page-hero container">
          <p className="eyebrow">THE UNCP ACM CHAPTER</p>
          <h1>
            Different interests.
            <br />
            <span>A shared curiosity.</span>
          </h1>
          <p>
            A community for students who want to explore technology, make
            connections, and learn together.
          </p>
        </section>
        <section className="section container about-grid">
          <div className="about-poster" aria-hidden="true">
            <span>
              CODE.
              <br />
              CONNECT.
              <br />
              <b>CREATE.</b>
            </span>
            <Braces size={96} />
            <small>UNCP ACM · PEMBROKE, NORTH CAROLINA</small>
          </div>
          <div>
            <p className="eyebrow">WHO WE ARE</p>
            <h2>
              Computing belongs
              <br />
              to curious people.
            </h2>
            <p className="large-copy">
              The Association for Computing Machinery student community at UNC
              Pembroke brings together people interested in computers and
              technology.
            </p>
            <p>
              The university describes the chapter as a place for coding
              challenges, interview practice, robotic projects, speakers, and
              meeting students with shared interests.
            </p>
            <p>
              You can start with curiosity. Explore a resource, try an activity,
              or get in touch with the chapter through the official university
              directory.
            </p>
            <a
              className="button button-dark"
              href={departmentUrl}
              target="_blank"
              rel="noreferrer"
            >
              Official chapter information <ExternalLink size={16} />
            </a>
          </div>
        </section>
        <section className="section section-soft">
          <div className="container">
            <Intro
              eyebrow="WAYS TO GROW"
              title="There’s more than one way to belong."
            />
            <div className="values-grid">
              {[
                {
                  Icon: Code2,
                  title: "Try something new",
                  copy: "Explore a technology, experiment with a coding challenge, or take the first step on a personal project.",
                },
                {
                  Icon: Users,
                  title: "Learn with others",
                  copy: "Share what you know, ask a question, and meet people with different strengths and perspectives.",
                },
                {
                  Icon: BriefcaseBusiness,
                  title: "Build your next step",
                  copy: "Practice talking about your work, strengthen your portfolio, and prepare for conversations about your future.",
                },
              ].map(({ Icon, title, copy }) => (
                <article className="value-item" key={title}>
                  <Icon size={29} />
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section container">
          <Intro eyebrow="MEET THE CHAPTER" title="Start a conversation.">
            The university’s department directory lists these chapter contacts.
            Follow the official listing for current appointments and contact
            details.
          </Intro>
          <div className="leaders-grid">
            {[
              ["AT", "Allyson Taylor", "President"],
              ["ED", "Ezequiel Delgado Diaz", "Vice president"],
              ["EO", "Eniola Osunsanya", "Secretary"],
            ].map(([initials, name, role]) => (
              <article className="leader" key={name}>
                <span className="avatar">{initials}</span>
                <h3>{name}</h3>
                <p>{role}</p>
              </article>
            ))}
          </div>
          <a
            href={departmentUrl}
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Chapter contacts in the university directory{" "}
            <ExternalLink size={15} />
          </a>
          <div className="project-note" id="project-note">
            <h3>About this website</h3>
            <p>
              This is a student coursework prototype for the UNCP ACM Chapter.
              It is not an official university service. The calendar uses
              clearly labeled sample events to demonstrate website features.
              Website accounts, RSVPs, and saved resources are functional. An
              account does not verify university enrollment or enroll you in
              national ACM membership.
            </p>
            <p>
              Chapter descriptions and listed contacts were checked against the{" "}
              <a href={departmentUrl} target="_blank" rel="noreferrer">
                UNCP department directory
              </a>{" "}
              on December 1, 2026.
            </p>
          </div>
        </section>
      </>
    );
  else if (path === "/events") {
    const filtered = events.filter(
      (e) =>
        (filter === "All" || e.category === filter) &&
        `${e.title} ${e.description}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    );
    content = (
      <>
        <section className="page-hero container">
          <p className="eyebrow">LEARN. CONNECT. MAKE SOMETHING.</p>
          <h1>
            Good things happen
            <br />
            <span>when we show up.</span>
          </h1>
          <p>
            Find a workshop, a conversation, or a reason to start building. Your
            next idea could begin here.
          </p>
        </section>
        <section className="container events-section">
          <div className="notice">
            <CalendarDays size={22} />
            <div>
              <strong>A sample calendar, with real functionality.</strong>
              <p>
                These illustrative events demonstrate RSVPs and calendar
                downloads. Confirm actual chapter meetings through the{" "}
                <a href={departmentUrl} target="_blank" rel="noreferrer">
                  official directory
                </a>
                .
              </p>
            </div>
          </div>
          {renderFilters({
            values: ["All", "Workshop", "Career", "Build night", "Community"],
            label: "events",
          })}
          <p className="result-count" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "event" : "events"}
          </p>
          <div className="event-grid">
            {filtered.map((item) => (
              <EventCard item={item} key={item.id} />
            ))}
          </div>
          {!filtered.length && emptyResults}
        </section>
      </>
    );
  } else if (event)
    content = (
      <section className="container event-detail">
        <a className="breadcrumb" href="/events">
          Events / {event.category}
        </a>
        <div className="event-detail-grid">
          <div>
            <div className="inline-tags">
              <Tag>{event.category}</Tag>
              <Tag>Sample event</Tag>
            </div>
            <h1>{event.title}</h1>
            <p className="large-copy">{event.description}</p>
            <EventArt variant={event.art} />
            <h2>What we’ll explore</h2>
            <ul className="takeaways">
              {event.takeaways.map((t) => (
                <li key={t}>
                  <CheckCircle2 size={20} />
                  {t}
                </li>
              ))}
            </ul>
            <h2>Come as you are.</h2>
            <p>
              This sample activity is designed to show what a welcoming chapter
              event can look like. You don’t need to have all the answers to
              take part.
            </p>
          </div>
          <aside className="event-aside">
            <span className="eyebrow">THE DETAILS</span>
            <h2>Make it a date.</h2>
            <div className="event-fact">
              <CalendarDays />
              <div>
                <strong>
                  {eventDate(event.date, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </strong>
                <span>
                  {eventDate(event.date, {
                    hour: "numeric",
                    minute: "2-digit",
                  })}{" "}
                  –{" "}
                  {eventDate(event.end, { hour: "numeric", minute: "2-digit" })}{" "}
                  ET
                </span>
              </div>
            </div>
            <div className="event-fact">
              <MapPin />
              <div>
                <strong>{event.location}</strong>
                <span>Illustrative location</span>
              </div>
            </div>
            <div className="event-fact">
              <Users />
              <div>
                <strong>{event.level}</strong>
                <span>Bring a laptop and your curiosity</span>
              </div>
            </div>
            <Rsvp item={event} full />
            <a
              className="button button-outline"
              href={`/api/calendar/${event.id}`}
              download
            >
              <Download size={17} />
              Add sample to calendar
            </a>
            <p className="fine-print">
              Coursework sample event. Your RSVP is saved to your website
              account; this is not registration for an official meeting.
            </p>
          </aside>
        </div>
      </section>
    );
  else if (path === "/resources") {
    const filtered = resources.filter(
      (r) =>
        (filter === "All" || r.category === filter) &&
        `${r.title} ${r.description} ${r.source}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    );
    content = (
      <>
        <section className="page-hero container">
          <p className="eyebrow">A LITTLE HELP FOR YOUR NEXT BIG IDEA</p>
          <h1>
            Stay curious.
            <br />
            <span>Keep building.</span>
          </h1>
          <p>
            A starting point for learning, preparing, and exploring. Save useful
            resources to find them again in your dashboard.
          </p>
        </section>
        <section className="section container resource-section">
          {renderFilters({
            values: ["All", "Development", "Career", "Community"],
            label: "resources",
          })}
          <p className="result-count" aria-live="polite">
            {filtered.length} resources
          </p>
          <div className="resource-grid">
            {filtered.map((r) => {
              const Icon =
                r.icon === "code"
                  ? Code2
                  : r.icon === "git"
                    ? GitBranch
                    : r.icon === "shield"
                      ? ShieldCheck
                      : r.icon === "users"
                        ? Users
                        : r.icon === "briefcase"
                          ? BriefcaseBusiness
                          : BookOpen;
              const saved = data.bookmarks.includes(r.id);
              return (
                <article className="resource-card" key={r.id}>
                  <div className="resource-card-top">
                    <span className="resource-icon">
                      <Icon size={25} />
                    </span>
                    <Tag>{r.category}</Tag>
                  </div>
                  <p className="resource-source">{r.source}</p>
                  <h2>{r.title}</h2>
                  <p>{r.description}</p>
                  <div className="resource-actions">
                    <a
                      href={r.url}
                      className="text-link"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Explore resource <ExternalLink size={15} />
                    </a>
                    <button
                      className={`save-button ${saved ? "is-saved" : ""}`}
                      aria-label={`${saved ? "Unsave" : "Save"} ${r.title}`}
                      disabled={!ready || pending === r.id}
                      onClick={() => toggleSave("bookmarks", r.id)}
                    >
                      <Bookmark
                        size={20}
                        fill={saved ? "currentColor" : "none"}
                      />
                      <span>{saved ? "Saved" : "Save"}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {!filtered.length && emptyResults}
        </section>
      </>
    );
  } else if (path === "/join" || path === "/login")
    content = (
      <AuthPage
        joining={path === "/join"}
        member={member}
        onAuth={(m, c) => {
          setMember(m);
          setCsrf(c);
        }}
      />
    );
  else if (path === "/dashboard")
    content = !ready ? (
      <div className="container loading-page">
        <LoaderCircle className="spin" />
        <p>Loading your chapter space…</p>
      </div>
    ) : !member ? (
      <section className="container empty-state protected-state">
        <LayoutDashboard size={42} />
        <p className="eyebrow">YOUR CHAPTER SPACE</p>
        <h1>
          A little space
          <br />
          to make your own.
        </h1>
        <p>Sign in to view your member profile, RSVPs, and saved resources.</p>
        <a className="button button-dark" href="/login?next=%2Fdashboard">
          Sign in to your account
        </a>
      </section>
    ) : (
      <>
        <section className="dashboard-heading container">
          <div>
            <p className="eyebrow">YOUR CHAPTER SPACE</p>
            <h1>
              Hey, {member.firstName}
              <span className="gold-text">.</span>
            </h1>
            <p>Good to have you here. Let’s see what’s next.</p>
          </div>
          <a className="button button-outline" href="/events">
            <CalendarDays size={17} />
            Find an event
          </a>
        </section>
        <section className="container dashboard-grid">
          <div className="dashboard-main">
            <div className="dashboard-stats">
              <div>
                <CalendarDays />
                <strong>{data.rsvps.length}</strong>
                <span>Event RSVPs</span>
              </div>
              <div>
                <Bookmark />
                <strong>{data.bookmarks.length}</strong>
                <span>Saved resources</span>
              </div>
              <div>
                <Users />
                <strong>Your people</strong>
                <span>One curious community</span>
              </div>
            </div>
            <div className="dashboard-panel">
              <div className="panel-heading">
                <h2>Your event lineup</h2>
                <a href="/events">Browse events</a>
              </div>
              <p className="fine-print">
                Sample events for the coursework calendar.
              </p>
              {data.rsvps.length ? (
                events
                  .filter((e) => data.rsvps.includes(e.id))
                  .map((e) => (
                    <div className="saved-event" key={e.id}>
                      <div className="date-tile">
                        <span>{eventDate(e.date, { month: "short" })}</span>
                        <strong>{eventDate(e.date, { day: "numeric" })}</strong>
                      </div>
                      <div>
                        <a href={`/events/${e.id}`}>
                          <strong>{e.title}</strong>
                        </a>
                        <p>
                          {eventDate(e.date, {
                            hour: "numeric",
                            minute: "2-digit",
                          })}{" "}
                          ET · {e.category}
                        </p>
                      </div>
                      <button
                        className="text-button"
                        onClick={() => toggleSave("rsvps", e.id)}
                        disabled={pending === e.id}
                      >
                        Cancel RSVP
                      </button>
                    </div>
                  ))
              ) : (
                <div className="compact-empty">
                  <CalendarDays size={28} />
                  <p>Your next chapter is wide open.</p>
                  <span>Find a sample event and add your first RSVP.</span>
                  <a className="button button-light" href="/events">
                    Explore events
                  </a>
                </div>
              )}
            </div>
            <div className="dashboard-panel">
              <div className="panel-heading">
                <h2>Your learning shelf</h2>
                <a href="/resources">Find resources</a>
              </div>
              {data.bookmarks.length ? (
                resources
                  .filter((r) => data.bookmarks.includes(r.id))
                  .map((r) => (
                    <div className="saved-resource" key={r.id}>
                      <BookOpen size={22} />
                      <div>
                        <a href={r.url} target="_blank" rel="noreferrer">
                          <strong>{r.title}</strong>
                          <ExternalLink size={13} />
                        </a>
                        <p>{r.source}</p>
                      </div>
                      <button
                        className="icon-button"
                        aria-label={`Remove ${r.title}`}
                        onClick={() => toggleSave("bookmarks", r.id)}
                        disabled={pending === r.id}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ))
              ) : (
                <div className="compact-empty">
                  <BookOpen size={28} />
                  <p>A good place for your next idea.</p>
                  <span>Save resources as you explore the collection.</span>
                  <a className="button button-light" href="/resources">
                    Browse resources
                  </a>
                </div>
              )}
            </div>
          </div>
          <aside className="dashboard-sidebar">
            <div className="member-card">
              <div className="member-card-top">
                <span>UNCP ACM</span>
                <Braces size={24} />
              </div>
              <div className="member-avatar">
                {member.firstName[0]}
                {member.lastName[0]}
              </div>
              <h2>
                {member.firstName} {member.lastName}
              </h2>
              <p>{member.major || "Curious mind. Future builder."}</p>
              <div className="member-card-bottom">
                <span>WEBSITE MEMBER</span>
                <strong>{member.memberNumber}</strong>
              </div>
            </div>
            <ProfileForm
              member={member}
              onSave={async (body) => {
                const result = await mutate<{ member: Member }>(
                  "/api/profile",
                  "PATCH",
                  body,
                );
                setMember(result.member);
                setToast("Your profile is updated.");
              }}
            />
            <p className="fine-print account-note">
              Your profile is private to your website account. No public member
              directory is enabled.
            </p>
          </aside>
        </section>
      </>
    );
  else
    content = (
      <section className="container empty-state not-found">
        <Braces size={50} />
        <p className="eyebrow">404 · PAGE NOT FOUND</p>
        <h1>
          Let’s get back
          <br />
          to building.
        </h1>
        <p>We couldn’t find that page. There’s still plenty to explore.</p>
        <a href="/" className="button button-dark">
          Back to the homepage
        </a>
      </section>
    );
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <a className="wordmark" href="/" aria-label="UNCP ACM home">
            <span className="logo-mark">
              <Braces size={25} />
            </span>
            <span>
              <strong>
                UNCP<span className="wordmark-acm"> ACM</span>
              </strong>
              <small>STUDENT CHAPTER</small>
            </span>
          </a>
          <button
            className="menu-toggle"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
          <nav
            id="main-navigation"
            className={menuOpen ? "navigation is-open" : "navigation"}
            aria-label="Main navigation"
          >
            {[
              ["/", "Home"],
              ["/about", "Our chapter"],
              ["/events", "Events"],
              ["/resources", "Resources"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                aria-current={
                  path === href || (href === "/events" && event)
                    ? "page"
                    : undefined
                }
              >
                {label}
              </a>
            ))}
            <div className="nav-actions">
              {member ? (
                <>
                  <a className="nav-signin" href="/dashboard">
                    <LayoutDashboard size={16} />
                    Dashboard
                  </a>
                  <button
                    className="button button-small button-outline"
                    onClick={logout}
                    disabled={pending === "logout"}
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <a className="nav-signin" href="/login">
                    Sign in
                  </a>
                  <a className="button button-small button-dark" href="/join">
                    Join the chapter
                  </a>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>
      <main id="main-content">
        {error && (
          <div className="container global-error" role="alert">
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="icon-button"
              aria-label="Dismiss error"
            >
              <X size={18} />
            </button>
          </div>
        )}
        {content}
      </main>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <a className="wordmark footer-wordmark" href="/">
                <span className="logo-mark">
                  <Braces size={25} />
                </span>
                <span>
                  <strong>UNCP ACM</strong>
                  <small>STUDENT CHAPTER</small>
                </span>
              </a>
              <p>Computing is better together.</p>
            </div>
            <div className="footer-links">
              <a href="/about">Our chapter</a>
              <a href="/events">Events</a>
              <a href="/resources">Resources</a>
              <a href={departmentUrl} target="_blank" rel="noreferrer">
                UNCP department <ExternalLink size={13} />
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} UNCP ACM website project.</span>
            <p>
              Student coursework prototype. Sample events are illustrative.{" "}
              <a href="/about#project-note">About this website</a>
            </p>
          </div>
        </div>
      </footer>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          <span>{toast}</span>
          <button
            aria-label="Dismiss notification"
            className="icon-button"
            onClick={() => setToast("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
