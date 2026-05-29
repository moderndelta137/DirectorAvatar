import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const modes = ["Learning", "Output"];
const apiSettingsKey = "director-avatar-api-settings-v1";
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const defaultApiSettings = {
  geminiApiKey: "",
  geminiModel: "gemini-3.5-flash",
  pineconeApiKey: "",
  pineconeIndexHost: ""
};

const starterMessages = {
  Learning: [
    {
      role: "Director",
      text: "Combat should be tactical, but not too reaction-heavy."
    },
        {
          role: "Director Avatar",
          text:
            "Learning Mode now saves conversations and proposed rules into D1.",
          summary: "Learning Mode saves proposed rules into D1.",
          details:
            "Director messages create conversation records, assistant records, and proposed rules that can later be approved or rejected.",
          evidence: []
    }
  ],
  Output: [
    {
      role: "Team Member",
      text: "Can we add optional parry timing for advanced players?"
    },
        {
          role: "Director Avatar",
          text:
            "Output Mode now reads approved direction from D1 before answering.",
          summary: "Output Mode reads approved D1 direction before answering.",
          details:
            "The Worker loads approved rules and official document chunks, then passes them into the answer prompt.",
          evidence: []
    }
  ]
};

function apiUrl(path) {
  return path.startsWith("http") ? path : `${apiBaseUrl}${path}`;
}

async function apiRequest(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    headers: {
      "content-type": "application/json",
      ...options.headers
    },
    ...options
  });
  const payload = await response.json();

  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || `Request failed: ${response.status}`);
  }

  return payload;
}

function loadApiSettings() {
  try {
    const raw = localStorage.getItem(apiSettingsKey);
    return raw ? { ...defaultApiSettings, ...JSON.parse(raw) } : defaultApiSettings;
  } catch {
    return defaultApiSettings;
  }
}

function toApiOptions(settings) {
  return {
    geminiApiKey: settings.geminiApiKey,
    geminiModel: settings.geminiModel,
    pineconeApiKey: settings.pineconeApiKey,
    pineconeIndexHost: settings.pineconeIndexHost
  };
}

function App() {
  const [mode, setMode] = useState("Learning");
  const [draft, setDraft] = useState("");
  const [rules, setRules] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [reviewItems, setReviewItems] = useState([]);
  const [messages, setMessages] = useState(starterMessages);
  const [conversationIds, setConversationIds] = useState({});
  const [lastConfidence, setLastConfidence] = useState("Proposal");
  const [aiProvider, setAiProvider] = useState("fallback");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [apiSettings, setApiSettings] = useState(loadApiSettings);
  const [isApiOptionsOpen, setIsApiOptionsOpen] = useState(false);
  const [apiTestStatus, setApiTestStatus] = useState("");
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [rulesCsvStatus, setRulesCsvStatus] = useState("");
  const [rulesFileKey, setRulesFileKey] = useState(0);
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [ruleDraft, setRuleDraft] = useState({
    title: "",
    content: "",
    category: ""
  });

  const refreshData = useCallback(async () => {
    setError("");
    const [rulesPayload, documentsPayload, reviewPayload] = await Promise.all([
      apiRequest("/api/rules"),
      apiRequest("/api/documents"),
      apiRequest("/api/review-items")
    ]);
    setRules(rulesPayload.rules ?? []);
    setDocuments(documentsPayload.documents ?? []);
    setReviewItems(reviewPayload.reviewItems ?? []);
  }, []);

  useEffect(() => {
    let isActive = true;

    refreshData()
      .catch((err) => {
        if (isActive) {
          setError(err instanceof Error ? err.message : "Failed to load API data");
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [refreshData]);

  const approvedRules = useMemo(
    () => rules.filter((rule) => rule.status === "approved"),
    [rules]
  );
  const proposedRules = useMemo(
    () => rules.filter((rule) => rule.status === "proposed"),
    [rules]
  );
  const currentMessages = messages[mode];
  const activeProposedRule = proposedRules[0] ?? null;
  const isEditingActiveRule = editingRuleId === activeProposedRule?.id;

  useEffect(() => {
    if (!activeProposedRule || editingRuleId !== activeProposedRule.id) {
      return;
    }

    setRuleDraft({
      title: activeProposedRule.title ?? "",
      content: activeProposedRule.content ?? "",
      category: activeProposedRule.category ?? ""
    });
  }, [activeProposedRule, editingRuleId]);

  async function handleSubmit(event) {
    event.preventDefault();
    const message = draft.trim();

    if (!message || isSending) {
      return;
    }

    setDraft("");
    setIsSending(true);
    setError("");
    setMessages((current) => ({
      ...current,
      [mode]: [
        ...current[mode],
        {
          role: mode === "Learning" ? "Director" : "Team Member",
          text: message
        }
      ]
    }));

    try {
      const payload = await apiRequest("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          mode: mode.toLowerCase(),
          userRole: mode === "Learning" ? "director" : "team_member",
          conversationId: conversationIds[mode],
          message,
          apiOptions: toApiOptions(apiSettings)
        })
      });

      setConversationIds((current) => ({
        ...current,
        [mode]: payload.conversationId
      }));
      setLastConfidence(payload.confidence ?? lastConfidence);
      setAiProvider(payload.aiProvider ?? aiProvider);
      setMessages((current) => ({
        ...current,
        [mode]: [
          ...current[mode],
          {
            role: "Director Avatar",
            text: payload.answer,
            summary: payload.summary,
            details: payload.details,
            evidence: payload.evidence ?? []
          }
        ]
      }));
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chat request failed");
    } finally {
      setIsSending(false);
    }
  }

  function handleDraftKeyDown(event) {
    if (event.key !== "Enter" || event.ctrlKey) {
      return;
    }

    event.preventDefault();

    if (draft.trim() && !isSending) {
      event.currentTarget.form?.requestSubmit();
    }
  }

  function handleRestartConversation() {
    setConversationIds((current) => {
      const next = { ...current };
      delete next[mode];
      return next;
    });
    setMessages((current) => ({
      ...current,
      [mode]: starterMessages[mode]
    }));
    setDraft("");
    setError("");
    setLastConfidence("Proposal");
  }

  async function handleRuleAction(ruleId, action) {
    setError("");

    try {
      await apiRequest(`/api/rules/${ruleId}/${action}`, {
        method: "POST",
        body: JSON.stringify({ approvedBy: "director" })
      });
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action} rule`);
    }
  }

  function startRuleEdit(rule) {
    setEditingRuleId(rule.id);
    setRuleDraft({
      title: rule.title ?? "",
      content: rule.content ?? "",
      category: rule.category ?? ""
    });
  }

  function cancelRuleEdit() {
    setEditingRuleId(null);
    setRuleDraft({
      title: "",
      content: "",
      category: ""
    });
  }

  async function handleSaveRuleEdit(event, rule) {
    event.preventDefault();

    if (!rule) {
      return;
    }

    setError("");

    try {
      await apiRequest(`/api/rules/${rule.id}`, {
        method: "POST",
        body: JSON.stringify({
          title: ruleDraft.title,
          content: ruleDraft.content,
          category: ruleDraft.category,
          status: rule.status
        })
      });
      cancelRuleEdit();
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save rule edit");
    }
  }

  function renderRuleEditForm(rule) {
    return (
      <form
        className="rule-edit-form"
        onSubmit={(event) => handleSaveRuleEdit(event, rule)}
      >
        <label>
          Title
          <input
            onChange={(event) =>
              setRuleDraft((current) => ({
                ...current,
                title: event.target.value
              }))
            }
            required
            value={ruleDraft.title}
          />
        </label>
        <label>
          Category
          <input
            onChange={(event) =>
              setRuleDraft((current) => ({
                ...current,
                category: event.target.value
              }))
            }
            value={ruleDraft.category}
          />
        </label>
        <label>
          Rule
          <textarea
            onChange={(event) =>
              setRuleDraft((current) => ({
                ...current,
                content: event.target.value
              }))
            }
            required
            rows={6}
            value={ruleDraft.content}
          />
        </label>
        <div className="approval-actions">
          <button type="submit">Save</button>
          <button className="secondary" onClick={cancelRuleEdit} type="button">
            Cancel
          </button>
        </div>
      </form>
    );
  }

  async function handleExportRules() {
    setError("");
    setRulesCsvStatus("Exporting rules...");

    try {
      const response = await fetch(apiUrl("/api/rules/export"));

      if (!response.ok) {
        throw new Error(`Export failed: ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "director-avatar-rules.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setRulesCsvStatus("Rules exported.");
    } catch (err) {
      setRulesCsvStatus("");
      setError(err instanceof Error ? err.message : "Rule export failed");
    }
  }

  async function handleImportRules(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");
    setRulesCsvStatus(`Importing ${file.name}...`);

    try {
      const response = await fetch(apiUrl("/api/rules/import"), {
        method: "POST",
        headers: {
          "content-type": "text/csv; charset=utf-8"
        },
        body: await file.text()
      });
      const payload = await response.json();

      if (!response.ok || payload.ok === false) {
        throw new Error(payload.error || `Import failed: ${response.status}`);
      }

      if (payload.rules) {
        setRules(payload.rules);
      }
      setRulesCsvStatus(
        `Saved ${payload.imported} rule rows. Deleted ${payload.deleted ?? 0}.`
      );
      setRulesFileKey((current) => current + 1);
      await refreshData();
    } catch (err) {
      setRulesCsvStatus("");
      setError(err instanceof Error ? err.message : "Rule import failed");
    }
  }

  function handleApiSettingChange(field, value) {
    setApiSettings((current) => {
      const next = { ...current, [field]: value };
      localStorage.setItem(apiSettingsKey, JSON.stringify(next));
      return next;
    });
  }

  async function handleApiProbe(provider) {
    setIsTestingApi(true);
    setApiTestStatus(`Testing ${provider}...`);

    try {
      const payload = await apiRequest("/api/test-connection", {
        method: "POST",
        body: JSON.stringify({
          provider,
          apiOptions: toApiOptions(apiSettings)
        })
      });
      setApiTestStatus(
        `${provider} ok. ${payload.responsePreview ? payload.responsePreview : ""}`
      );
    } catch (err) {
      setApiTestStatus(
        `${provider} failed. ${
          err instanceof Error ? err.message : "Connection test failed"
        }`
      );
    } finally {
      setIsTestingApi(false);
    }
  }

  async function handlePineconeReindex() {
    setIsTestingApi(true);
    setApiTestStatus("Syncing changed D1 data...");

    try {
      let totalUpserted = 0;
      let totalDeleted = 0;
      let totalChunks = 0;
      let totalRules = 0;
      let hasMore = true;
      let pass = 0;
      let lastMode = "incremental";

      while (hasMore && pass < 60) {
        pass += 1;
        setApiTestStatus(
          `Changed-data sync batch ${pass}...`
        );

        const payload = await apiRequest("/api/pinecone/reindex", {
          method: "POST",
          body: JSON.stringify({
            apiOptions: toApiOptions(apiSettings),
            limit: 2
          })
        });

        totalUpserted += payload.reindex.upserted ?? 0;
        totalDeleted += payload.reindex.deleted ?? 0;
        totalChunks += payload.reindex.chunks ?? 0;
        totalRules += payload.reindex.rules ?? 0;
        hasMore = Boolean(payload.reindex.hasMore);
        lastMode = payload.reindex.mode ?? lastMode;
      }

      setApiTestStatus(
        `Pinecone ${lastMode} sync complete: ${totalUpserted} upserted, ${totalDeleted} deleted (${totalChunks} chunks, ${totalRules} rules).`
      );
    } catch (err) {
      setApiTestStatus(
        `Pinecone reindex failed. ${
          err instanceof Error ? err.message : "Reindex failed"
        }`
      );
    } finally {
      setIsTestingApi(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="product-name">Director Avatar</p>
          <h1>Direction management console</h1>
        </div>
        <div className="status-strip" aria-label="Project status">
          <span>{approvedRules.length} approved rules</span>
          <span>{proposedRules.length} proposed rules</span>
          <span>{reviewItems.length} review items</span>
        </div>
      </header>

      {error ? <div className="error-banner">{error}</div> : null}

      <section className="workspace" aria-label="Director Avatar workspace">
        <aside className="sidebar" aria-label="Navigation and mode">
          <div className="mode-card">
            <p className="section-label">Mode</p>
            <div className="segmented-control">
              {modes.map((item) => (
                <button
                  className={item === mode ? "active" : ""}
                  key={item}
                  onClick={() => setMode(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <nav className="nav-list" aria-label="Main sections">
            <button className="selected" type="button">Chat</button>
            <button type="button">Direction Dashboard</button>
            <button type="button">Rule Approval</button>
            <button type="button">Pending Review</button>
            <button type="button">Reports</button>
          </nav>

          <div className="metric-list" aria-label="Dashboard counts">
            <Metric label="Rules loaded" value={rules.length} />
            <Metric label="Documents" value={documents.length} />
            <Metric
              label="Messages shown"
              value={messages.Learning.length + messages.Output.length}
            />
            <Metric label="Needs director" value={reviewItems.length} />
          </div>
        </aside>

        <section className="chat-panel" aria-label={`${mode} chat`}>
          <div className="panel-header">
            <div>
              <p className="section-label">{mode} Mode</p>
              <h2>{mode === "Learning" ? "Teach direction" : "Ask direction"}</h2>
            </div>
            <div className="chat-header-actions">
              <button onClick={handleRestartConversation} type="button">
                Refresh
              </button>
              <span className="confidence-badge">
                {mode === "Learning" ? "Proposal" : lastConfidence}
              </span>
            </div>
          </div>

          <div className="message-list" aria-live="polite">
            {currentMessages.map((message, index) => (
              <article
                className={`message ${message.role === "Director Avatar" ? "agent" : "user"}`}
                key={`${message.role}-${index}-${message.text.slice(0, 24)}`}
              >
                <p className="message-role">{message.role}</p>
                {message.role === "Director Avatar" ? (
                  <AssistantAnswer message={message} />
                ) : (
                  <p>{message.text}</p>
                )}
              </article>
            ))}
          </div>

          <form className="composer" onSubmit={handleSubmit}>
            <label htmlFor="message">Message</label>
            <textarea
              disabled={isSending}
              id="message"
              onKeyDown={handleDraftKeyDown}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={
                mode === "Learning"
                  ? "Explain new direction for the agent to learn..."
                  : "Ask whether a feature fits approved direction..."
              }
              rows={3}
              value={draft}
            />
            <div className="composer-actions">
              <span>
                {isLoading
                  ? "Loading D1 data..."
                  : `Connected to D1 official data (${documents.length} docs) and ${aiProvider}.`}
              </span>
              <button disabled={isSending || !draft.trim()} type="submit">
                {isSending ? "Sending" : "Send"}
              </button>
            </div>
          </form>
        </section>

        <aside className="context-panel" aria-label="Direction context">
          <section>
            <div className="panel-header compact">
              <div>
                <p className="section-label">Retrieved Direction</p>
                <h2>Approved rules</h2>
              </div>
            </div>
            <div className="rule-list">
              {approvedRules.length ? (
                approvedRules.map((rule) => (
                  <article className="rule-card" key={rule.id}>
                    {editingRuleId === rule.id ? (
                      renderRuleEditForm(rule)
                    ) : (
                      <>
                        <div>
                          <span>{rule.category ?? "uncategorized"}</span>
                          <strong>{rule.title}</strong>
                        </div>
                        <p>{rule.content}</p>
                        {mode === "Learning" ? (
                          <div className="rule-card-actions">
                            <button
                              className="secondary"
                              onClick={() => startRuleEdit(rule)}
                              type="button"
                            >
                              Edit
                            </button>
                          </div>
                        ) : null}
                      </>
                    )}
                  </article>
                ))
              ) : (
                <p className="empty-copy">No approved rules loaded.</p>
              )}
            </div>
          </section>

          <section className="approval-panel">
            <p className="section-label">Approval Queue</p>
            <div className="rule-csv-actions">
              <button onClick={handleExportRules} type="button">
                Export CSV
              </button>
              <label>
                Import CSV
                <input
                  accept=".csv,text/csv"
                  key={rulesFileKey}
                  onChange={handleImportRules}
                  type="file"
                />
              </label>
            </div>
            {rulesCsvStatus ? (
              <p className="csv-status" role="status">
                {rulesCsvStatus}
              </p>
            ) : null}
            {activeProposedRule ? (
              <>
                {isEditingActiveRule ? (
                  renderRuleEditForm(activeProposedRule)
                ) : (
                  <>
                    <h2>{activeProposedRule.title}</h2>
                    <p>{activeProposedRule.content}</p>
                    <div className="approval-actions">
                      <button
                        onClick={() => handleRuleAction(activeProposedRule.id, "approve")}
                        type="button"
                      >
                        Approve
                      </button>
                      <button
                        className="secondary"
                        onClick={() => startRuleEdit(activeProposedRule)}
                        type="button"
                      >
                        Edit
                      </button>
                      <button
                        className="danger"
                        onClick={() => handleRuleAction(activeProposedRule.id, "reject")}
                        type="button"
                      >
                        Reject
                      </button>
                    </div>
                  </>
                )}
              </>
            ) : (
              <p className="empty-copy">No proposed rules waiting.</p>
            )}
          </section>

          <section>
            <p className="section-label">Pending Review</p>
            <div className="review-list">
              {reviewItems.length ? (
                reviewItems.map((item) => (
                  <article className="review-item" key={item.id}>
                    <strong>{item.title}</strong>
                    <span>{item.priority} / {item.sourceType}</span>
                  </article>
                ))
              ) : (
                <p className="empty-copy">No open review items.</p>
              )}
            </div>
          </section>
        </aside>
      </section>

      <button
        className="api-options-button"
        onClick={() => setIsApiOptionsOpen(true)}
        type="button"
      >
        API
      </button>

      {isApiOptionsOpen ? (
        <ApiOptionsDialog
          apiSettings={apiSettings}
          apiTestStatus={apiTestStatus}
          isTestingApi={isTestingApi}
          onChange={handleApiSettingChange}
          onClose={() => setIsApiOptionsOpen(false)}
            onProbe={handleApiProbe}
            onReindex={handlePineconeReindex}
        />
      ) : null}
    </main>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function AssistantAnswer({ message }) {
  const [isOpen, setIsOpen] = useState(false);
  const summary = message.summary || stripMarkdown(message.text);
  const details = message.details || message.text;
  const evidence = message.evidence ?? [];

  return (
    <div className="answer-card">
      <p className="answer-summary">{summary}</p>
      <button
        className="details-toggle"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        {isOpen ? "Hide detail" : "Show detail"}
      </button>
      {isOpen ? (
        <div className="answer-details">
          {details ? <FormattedMarkdown text={details} /> : null}
          {evidence.length ? (
            <section className="evidence-list">
              <p className="section-label">Evidence</p>
              {evidence.map((item, index) => (
                <article className="evidence-item" key={`${item.title}-${index}`}>
                  <strong>{item.title}</strong>
                  <span>
                    {item.sourcePath}
                    {item.heading ? ` / ${item.heading}` : ""}
                  </span>
                  <p>{item.excerpt}</p>
                </article>
              ))}
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function FormattedMarkdown({ text }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="formatted-markdown">
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          const [heading, ...rest] = block.split(/\n/);
          return (
            <section key={`${heading}-${index}`}>
              <h3>{heading.replace(/^##\s*/, "")}</h3>
              {rest.join("\n").trim() ? (
                <FormattedMarkdown text={rest.join("\n")} />
              ) : null}
            </section>
          );
        }

        const listItems = block
          .split(/\n/)
          .map((line) => line.trim())
          .filter((line) => /^[-*]\s+/.test(line));

        if (listItems.length) {
          return (
            <ul key={`list-${index}`}>
              {listItems.map((item) => (
                <li key={item}>{stripMarkdown(item.replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }

        return <p key={`p-${index}`}>{stripMarkdown(block)}</p>;
      })}
    </div>
  );
}

function stripMarkdown(value) {
  return String(value)
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function ApiOptionsDialog({
  apiSettings,
  apiTestStatus,
  isTestingApi,
  onChange,
  onClose,
  onProbe,
  onReindex
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-label="API options"
        aria-modal="true"
        className="api-modal"
        role="dialog"
      >
        <header className="api-modal-header">
          <div>
            <p className="section-label">API Options</p>
            <h2>Provider keys</h2>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            Close
          </button>
        </header>

        <div className="api-form">
          <section className="api-provider-card">
            <div className="api-provider-header">
              <div>
                <p className="section-label">Gemini</p>
                <h3>Generation model</h3>
              </div>
              <button
                disabled={isTestingApi}
                onClick={() => onProbe("gemini")}
                type="button"
              >
                Test
              </button>
            </div>
            <label>
              API key
              <input
                autoComplete="off"
                onChange={(event) => onChange("geminiApiKey", event.target.value)}
                placeholder="AIza..."
                type="password"
                value={apiSettings.geminiApiKey}
              />
            </label>
            <label>
              Model
              <select
                onChange={(event) => onChange("geminiModel", event.target.value)}
                value={apiSettings.geminiModel}
              >
                <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                <option value="gemini-3.5-pro">gemini-3.5-pro</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro</option>
              </select>
            </label>
          </section>

          <section className="api-provider-card">
            <div className="api-provider-header">
              <div>
                <p className="section-label">Pinecone</p>
                <h3>Vector index</h3>
              </div>
              <button
                disabled={isTestingApi}
                onClick={() => onProbe("pinecone")}
                type="button"
              >
                Test
              </button>
            </div>
            <label>
              API key
              <input
                autoComplete="off"
                onChange={(event) => onChange("pineconeApiKey", event.target.value)}
                placeholder="pcsk_..."
                type="password"
                value={apiSettings.pineconeApiKey}
              />
            </label>
            <label>
              Index host
              <input
                autoComplete="off"
                onChange={(event) =>
                  onChange("pineconeIndexHost", event.target.value)
                }
                placeholder="https://index-host.svc..."
                type="text"
                value={apiSettings.pineconeIndexHost}
              />
            </label>
            <button
              className="api-secondary-action"
              disabled={isTestingApi}
              onClick={onReindex}
              type="button"
            >
              Sync Changed D1 Data
            </button>
          </section>
        </div>

        <p className="api-cache-note">
          Keys save in this browser local cache. Worker receives them for chat and
          test requests only.
        </p>
        {apiTestStatus ? <p className="api-test-status">{apiTestStatus}</p> : null}
      </section>
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
