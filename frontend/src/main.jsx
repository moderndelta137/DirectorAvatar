import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const modes = ["Learning", "Output"];
const languages = ["en", "ja"];
const apiSettingsKey = "director-avatar-api-settings-v1";
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const defaultApiSettings = {
  geminiApiKey: "",
  geminiModel: "gemini-3.5-flash",
  pineconeApiKey: "",
  pineconeIndexHost: ""
};

const copy = {
  en: {
    activeLanguage: "English",
    api: "API",
    apiCacheNote:
      "Keys save in this browser local cache. Worker receives them for chat and test requests only.",
    apiKey: "API key",
    apiOptions: "API Options",
    approvalQueue: "Approval Queue",
    approve: "Approve",
    approvedRules: "approved rules",
    approvedRulesHeading: "Approved rules",
    askDirection: "Ask direction",
    cancel: "Cancel",
    category: "Category",
    chat: "Chat",
    chatRequestFailed: "Chat request failed",
    close: "Close",
    connectedStatus:
      "Connected to D1 official data ({documents} docs) and {provider}.",
    connectionTestFailed: "Connection test failed",
    consoleTitle: "Direction management console",
    directionContext: "Direction context",
    directionDashboard: "Direction Dashboard",
    documents: "Documents",
    edit: "Edit",
    discardProposal: "Discard proposal",
    english: "English",
    evidence: "Evidence",
    exportCsv: "Export CSV",
    exportFailed: "Export failed: {status}",
    exportingRules: "Exporting rules...",
    failedLoadApiData: "Failed to load API data",
    failedRuleAction: "Failed to {action} rule",
    failedSaveRuleEdit: "Failed to save rule edit",
    generationModel: "Generation model",
    hideDetail: "Hide detail",
    importCsv: "Import CSV",
    importFailed: "Import failed: {status}",
    importingFile: "Importing {file}...",
    indexHost: "Index host",
    japanese: "Japanese",
    language: "Language",
    learning: "Learning",
    learningMode: "Learning Mode",
    loadingD1: "Loading D1 data...",
    message: "Message",
    messagesShown: "Messages shown",
    mode: "Mode",
    model: "Model",
    needsDirector: "Needs director",
    noApprovedRules: "No approved rules loaded.",
    noOpenReviewItems: "No open review items.",
    noProposedRules: "No proposed rules waiting.",
    output: "Output",
    outputMode: "Output Mode",
    pendingReview: "Pending Review",
    pineconeReindexFailed: "Pinecone reindex failed. {message}",
    pineconeSyncBatch: "Changed-data sync batch {pass}...",
    pineconeSyncComplete:
      "Pinecone {mode} sync complete: {upserted} upserted, {deleted} deleted ({chunks} chunks, {rules} rules).",
    productName: "Director Avatar",
    proposal: "Proposal",
    proposalSubmitted: "Proposal sent to director review.",
    proposedRules: "proposed rules",
    providerFailed: "{provider} failed. {message}",
    providerKeys: "Provider keys",
    providerOk: "{provider} ok. {preview}",
    refresh: "Refresh",
    remove: "Remove",
    reject: "Reject",
    reports: "Reports",
    retrievedDirection: "Retrieved Direction",
    reviewItems: "review items",
    rule: "Rule",
    ruleApproval: "Rule Approval",
    ruleExportFailed: "Rule export failed",
    ruleImportFailed: "Rule import failed",
    rulesExported: "Rules exported.",
    rulesLoaded: "Rules loaded",
    savedRuleRows: "Saved {imported} rule rows. Deleted {deleted}.",
    save: "Save",
    send: "Send",
    sending: "Sending",
    showDetail: "Show detail",
    submitProposal: "Submit proposal",
    proposalConfirmQuestion: "Turn this idea into a proposal for director review?",
    proposalSubmitFailed: "Proposal submit failed",
    syncChangedD1Data: "Sync Changed D1 Data",
    syncingChangedD1: "Syncing changed D1 data...",
    teachDirection: "Teach direction",
    test: "Test",
    testingProvider: "Testing {provider}...",
    title: "Title",
    uncategorized: "uncategorized",
    vectorIndex: "Vector index",
    workspace: "Director Avatar workspace"
  },
  ja: {
    activeLanguage: "日本語",
    api: "API",
    apiCacheNote:
      "キーはこのブラウザーのローカルキャッシュに保存されます。Worker はチャットと接続テストのときだけ受け取ります。",
    apiKey: "API キー",
    apiOptions: "API 設定",
    approvalQueue: "承認待ち",
    approve: "承認",
    approvedRules: "承認済みルール",
    approvedRulesHeading: "承認済みルール",
    askDirection: "ディレクションを聞く",
    cancel: "キャンセル",
    category: "カテゴリ",
    chat: "チャット",
    chatRequestFailed: "チャット要求に失敗しました",
    close: "閉じる",
    connectedStatus:
      "D1 公式データ（{documents} 件のドキュメント）と {provider} に接続中。",
    connectionTestFailed: "接続テストに失敗しました",
    consoleTitle: "ディレクション管理コンソール",
    directionContext: "ディレクションコンテキスト",
    directionDashboard: "ディレクションダッシュボード",
    documents: "ドキュメント",
    edit: "編集",
    discardProposal: "提案を破棄",
    english: "英語",
    evidence: "根拠",
    exportCsv: "CSV 書き出し",
    exportFailed: "書き出し失敗: {status}",
    exportingRules: "ルールを書き出し中...",
    failedLoadApiData: "API データの読み込みに失敗しました",
    failedRuleAction: "ルールの {action} に失敗しました",
    failedSaveRuleEdit: "ルール編集の保存に失敗しました",
    generationModel: "生成モデル",
    hideDetail: "詳細を隠す",
    importCsv: "CSV 取り込み",
    importFailed: "取り込み失敗: {status}",
    importingFile: "{file} を取り込み中...",
    indexHost: "インデックスホスト",
    japanese: "日本語",
    language: "言語",
    learning: "学習",
    learningMode: "学習モード",
    loadingD1: "D1 データを読み込み中...",
    message: "メッセージ",
    messagesShown: "表示メッセージ数",
    mode: "モード",
    model: "モデル",
    needsDirector: "ディレクター確認",
    noApprovedRules: "承認済みルールはありません。",
    noOpenReviewItems: "未対応のレビュー項目はありません。",
    noProposedRules: "承認待ちルールはありません。",
    output: "出力",
    outputMode: "出力モード",
    pendingReview: "要確認",
    pineconeReindexFailed: "Pinecone 再インデックス失敗。{message}",
    pineconeSyncBatch: "変更データ同期バッチ {pass}...",
    pineconeSyncComplete:
      "Pinecone {mode} 同期完了: {upserted} 件追加、{deleted} 件削除（{chunks} チャンク、{rules} ルール）。",
    productName: "Director Avatar",
    proposal: "提案",
    proposalSubmitted: "提案をディレクターレビューへ送りました。",
    proposedRules: "提案ルール",
    providerFailed: "{provider} 失敗。{message}",
    providerKeys: "プロバイダーキー",
    providerOk: "{provider} OK。{preview}",
    refresh: "更新",
    reject: "却下",
    reports: "レポート",
    retrievedDirection: "取得したディレクション",
    reviewItems: "レビュー項目",
    rule: "ルール",
    ruleApproval: "ルール承認",
    ruleExportFailed: "ルール書き出しに失敗しました",
    ruleImportFailed: "ルール取り込みに失敗しました",
    rulesExported: "ルールを書き出しました。",
    rulesLoaded: "読み込み済みルール",
    savedRuleRows: "{imported} 件のルール行を保存。{deleted} 件削除。",
    save: "保存",
    send: "送信",
    sending: "送信中",
    showDetail: "詳細を表示",
    submitProposal: "提案として送る",
    proposalConfirmQuestion: "このアイデアをディレクターレビュー用の提案にしますか？",
    proposalSubmitFailed: "提案の送信に失敗しました",
    syncChangedD1Data: "変更済み D1 データを同期",
    syncingChangedD1: "変更済み D1 データを同期中...",
    teachDirection: "ディレクションを教える",
    test: "テスト",
    testingProvider: "{provider} をテスト中...",
    title: "タイトル",
    uncategorized: "未分類",
    vectorIndex: "ベクトルインデックス",
    workspace: "Director Avatar ワークスペース"
  }
};

const placeholders = {
  en: {
    learning: "Explain new direction for the agent to learn...",
    output: "Ask whether a feature fits approved direction..."
  },
  ja: {
    learning: "AI に学習させる新しいディレクションを説明...",
    output: "機能が承認済みディレクションに合うか質問..."
  }
};

const confidenceCopy = {
  en: {
    "Confirmed Direction": "Confirmed Direction",
    "Strong Inference": "Strong Inference",
    Proposal: "Proposal",
    "Needs Director Confirmation": "Needs Director Confirmation"
  },
  ja: {
    "Confirmed Direction": "確認済みディレクション",
    "Strong Inference": "強い推論",
    Proposal: "提案",
    "Needs Director Confirmation": "ディレクター確認が必要"
  }
};

const roleCopy = {
  en: {
    assistant: "Director Avatar",
    director: "Director",
    teamMember: "Team Member"
  },
  ja: {
    assistant: "Director Avatar",
    director: "ディレクター",
    teamMember: "チームメンバー"
  }
};

const starterMessages = {
  Learning: [],
  Output: []
};

function formatCopy(template, values = {}) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template
  );
}

function localizedValue(value, language) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value[language] ?? value.en ?? "";
  }

  return value ?? "";
}

function proposalKey(candidate) {
  if (!candidate) {
    return "";
  }

  return `${candidate.title ?? ""}::${candidate.content ?? ""}`;
}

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
  const [mode, setMode] = useState("Output");
  const [language, setLanguage] = useState("en");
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
  const [directionTab, setDirectionTab] = useState("rules");
  const [proposalStatuses, setProposalStatuses] = useState({});
  const [ruleDraft, setRuleDraft] = useState({
    title: "",
    content: "",
    category: ""
  });
  const t = useCallback(
    (key, values = {}) => formatCopy(copy[language][key] ?? copy.en[key] ?? key, values),
    [language]
  );
  const modeText = useCallback(
    (item) => (item === "Learning" ? t("learning") : t("output")),
    [t]
  );
  const modeName = mode === "Learning" ? t("learningMode") : t("outputMode");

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
  }, [t]);

  useEffect(() => {
    let isActive = true;

    refreshData()
      .catch((err) => {
        if (isActive) {
          setError(err instanceof Error ? err.message : t("failedLoadApiData"));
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
    () =>
      rules.filter(
        (rule) => rule.status === "proposed" && rule.createdBy !== "seed"
      ),
    [rules]
  );
  const currentMessages = messages[mode];
  const activeProposedRule =
    mode === "Learning"
      ? proposedRules[0] ?? null
      : proposedRules.find(
          (rule) =>
            rule.createdBy === "team_member" &&
            (!conversationIds.Output ||
              rule.sourceConversationId === conversationIds.Output)
        ) ?? null;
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
          roleKey: mode === "Learning" ? "director" : "teamMember",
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
            roleKey: "assistant",
            text: payload.answer,
            summary: payload.summary,
            details: payload.details,
            evidence: payload.evidence ?? [],
            proposalCandidate: payload.proposalCandidate,
            conversationId: payload.conversationId
          }
        ]
      }));
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("chatRequestFailed"));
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
        body:
          action === "approve"
            ? JSON.stringify({ approvedBy: "director" })
            : undefined
      });
      await refreshData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("failedRuleAction", { action: t(action) })
      );
    }
  }

  async function handleSubmitProposal(candidate, conversationId) {
    if (!candidate || !conversationId) {
      return;
    }

    const key = proposalKey(candidate);
    setError("");
    setProposalStatuses((current) => ({ ...current, [key]: "submitting" }));

    try {
      const payload = await apiRequest("/api/proposals", {
        method: "POST",
        body: JSON.stringify({
          title: candidate.title,
          content: candidate.content,
          conversationId
        })
      });

      if (payload.rules) {
        setRules(payload.rules);
      }
      if (payload.reviewItems) {
        setReviewItems(payload.reviewItems);
      }
      setProposalStatuses((current) => ({ ...current, [key]: "submitted" }));
    } catch (err) {
      setProposalStatuses((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
      setError(err instanceof Error ? err.message : t("proposalSubmitFailed"));
    }
  }

  function handleDiscardProposal(candidate) {
    const key = proposalKey(candidate);
    setProposalStatuses((current) => ({ ...current, [key]: "discarded" }));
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
      setError(err instanceof Error ? err.message : t("failedSaveRuleEdit"));
    }
  }

  function renderRuleEditForm(rule) {
    return (
      <form
        className="rule-edit-form"
        onSubmit={(event) => handleSaveRuleEdit(event, rule)}
      >
        <label>
          {t("title")}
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
          {t("category")}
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
          {t("rule")}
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
          <button type="submit">{t("save")}</button>
          <button className="secondary" onClick={cancelRuleEdit} type="button">
            {t("cancel")}
          </button>
        </div>
      </form>
    );
  }

  async function handleExportRules() {
    setError("");
    setRulesCsvStatus(t("exportingRules"));

    try {
      const response = await fetch(apiUrl("/api/rules/export"));

      if (!response.ok) {
        throw new Error(t("exportFailed", { status: response.status }));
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
      setRulesCsvStatus(t("rulesExported"));
    } catch (err) {
      setRulesCsvStatus("");
      setError(err instanceof Error ? err.message : t("ruleExportFailed"));
    }
  }

  async function handleImportRules(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");
    setRulesCsvStatus(t("importingFile", { file: file.name }));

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
        throw new Error(payload.error || t("importFailed", { status: response.status }));
      }

      if (payload.rules) {
        setRules(payload.rules);
      }
      setRulesCsvStatus(
        t("savedRuleRows", {
          imported: payload.imported,
          deleted: payload.deleted ?? 0
        })
      );
      setRulesFileKey((current) => current + 1);
      await refreshData();
    } catch (err) {
      setRulesCsvStatus("");
      setError(err instanceof Error ? err.message : t("ruleImportFailed"));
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
    setApiTestStatus(t("testingProvider", { provider }));

    try {
      const payload = await apiRequest("/api/test-connection", {
        method: "POST",
        body: JSON.stringify({
          provider,
          apiOptions: toApiOptions(apiSettings)
        })
      });
      setApiTestStatus(
        t("providerOk", {
          provider,
          preview: payload.responsePreview ? payload.responsePreview : ""
        })
      );
    } catch (err) {
      setApiTestStatus(
        t("providerFailed", {
          provider,
          message: err instanceof Error ? err.message : t("connectionTestFailed")
        })
      );
    } finally {
      setIsTestingApi(false);
    }
  }

  async function handlePineconeReindex() {
    setIsTestingApi(true);
    setApiTestStatus(t("syncingChangedD1"));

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
          t("pineconeSyncBatch", { pass })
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
        t("pineconeSyncComplete", {
          mode: lastMode,
          upserted: totalUpserted,
          deleted: totalDeleted,
          chunks: totalChunks,
          rules: totalRules
        })
      );
    } catch (err) {
      setApiTestStatus(
        t("pineconeReindexFailed", {
          message: err instanceof Error ? err.message : "Reindex failed"
        })
      );
    } finally {
      setIsTestingApi(false);
    }
  }

  return (
    <main className={`app-shell mode-${mode.toLowerCase()}`} lang={language}>
      <header className="topbar">
        <div>
          <p className="product-name">{t("productName")}</p>
          <h1>{t("consoleTitle")}</h1>
        </div>
        <div className="topbar-actions">
          <div className="language-tabs" aria-label={t("language")}>
            {languages.map((item) => (
              <button
                className={item === language ? "active" : ""}
                key={item}
                onClick={() => setLanguage(item)}
                type="button"
              >
                {item === "ja" ? t("japanese") : t("english")}
              </button>
            ))}
          </div>
          <div className="status-strip" aria-label="Project status">
            <span>{approvedRules.length} {t("approvedRules")}</span>
            <span>{proposedRules.length} {t("proposedRules")}</span>
          </div>
        </div>
      </header>

      {error ? <div className="error-banner">{error}</div> : null}

      <section className="workspace" aria-label={t("workspace")}>
        <aside className="sidebar" aria-label="Navigation and mode">
          <div className="mode-card">
            <p className="section-label">{t("mode")}</p>
            <div className="segmented-control">
              {modes.map((item) => (
                <button
                  className={item === mode ? "active" : ""}
                  key={item}
                  onClick={() => setMode(item)}
                  type="button"
                >
                  {modeText(item)}
                </button>
              ))}
            </div>
          </div>

          <nav className="nav-list" aria-label="Main sections">
            <button className="selected" type="button">{t("chat")}</button>
            <button type="button">{t("directionDashboard")}</button>
            <button type="button">{t("ruleApproval")}</button>
            <button type="button">{t("reports")}</button>
          </nav>

          <div className="metric-list" aria-label="Dashboard counts">
            <Metric label={t("rulesLoaded")} value={rules.length} />
            <Metric label={t("documents")} value={documents.length} />
            <Metric
              label={t("messagesShown")}
              value={messages.Learning.length + messages.Output.length}
            />
          </div>
        </aside>

        <section className="chat-panel" aria-label={`${modeName} ${t("chat")}`}>
          <div className="panel-header">
            <div>
              <p className="section-label">{modeName}</p>
              <h2>{mode === "Learning" ? t("teachDirection") : t("askDirection")}</h2>
            </div>
            <div className="chat-header-actions">
              <button onClick={handleRestartConversation} type="button">
                {t("refresh")}
              </button>
              <span className="confidence-badge">
                {mode === "Learning"
                  ? t("proposal")
                  : confidenceCopy[language][lastConfidence] ?? lastConfidence}
              </span>
            </div>
          </div>

          <div className="message-list" aria-live="polite">
            {currentMessages.map((message, index) => (
              <article
                className={`message ${message.roleKey === "assistant" ? "agent" : "user"}`}
                key={`${message.roleKey}-${index}-${String(localizedValue(message.text, language)).slice(0, 24)}`}
              >
                <p className="message-role">
                  {roleCopy[language][message.roleKey] ?? message.roleKey}
                </p>
                {message.roleKey === "assistant" ? (
                  <AssistantAnswer
                    language={language}
                    message={message}
                    onDiscardProposal={handleDiscardProposal}
                    onSubmitProposal={handleSubmitProposal}
                    proposalStatus={
                      proposalStatuses[proposalKey(message.proposalCandidate)]
                    }
                    t={t}
                  />
                ) : (
                  <p>{localizedValue(message.text, language)}</p>
                )}
              </article>
            ))}
          </div>

          <form className="composer" onSubmit={handleSubmit}>
            <label htmlFor="message">{t("message")}</label>
            <textarea
              disabled={isSending}
              id="message"
              onKeyDown={handleDraftKeyDown}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={
                mode === "Learning"
                  ? placeholders[language].learning
                  : placeholders[language].output
              }
              rows={3}
              value={draft}
            />
            <div className="composer-actions">
              <span>
                {isLoading
                  ? t("loadingD1")
                  : t("connectedStatus", {
                      documents: documents.length,
                      provider: aiProvider
                    })}
              </span>
              <button disabled={isSending || !draft.trim()} type="submit">
                {isSending ? t("sending") : t("send")}
              </button>
            </div>
          </form>
        </section>

        <aside className="right-rail" aria-label={t("directionContext")}>
          <div className="context-panel">
            <div className="panel-header compact">
              <div>
                <p className="section-label">{t("retrievedDirection")}</p>
                <h2>
                  {directionTab === "rules"
                    ? t("approvedRulesHeading")
                    : t("approvalQueue")}
                </h2>
              </div>
            </div>

            <div className="direction-tabs" aria-label={t("directionContext")}>
              <button
                className={directionTab === "rules" ? "active" : ""}
                onClick={() => setDirectionTab("rules")}
                type="button"
              >
                {t("approvedRulesHeading")}
              </button>
              <button
                className={directionTab === "approval" ? "active" : ""}
                onClick={() => setDirectionTab("approval")}
                type="button"
              >
                {t("approvalQueue")}
              </button>
            </div>

            {directionTab === "rules" ? (
              <section className="direction-tab-panel">
                <div className="rule-list">
                  {approvedRules.length ? (
                    approvedRules.map((rule) => (
                      <article className="rule-card" key={rule.id}>
                        {editingRuleId === rule.id ? (
                          renderRuleEditForm(rule)
                        ) : (
                          <>
                            <div className="rule-card-body">
                              <span>{rule.category ?? t("uncategorized")}</span>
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
                                  {t("edit")}
                                </button>
                                <button
                                  className="danger"
                                  onClick={() => handleRuleAction(rule.id, "archive")}
                                  type="button"
                                >
                                  {t("remove")}
                                </button>
                              </div>
                            ) : null}
                          </>
                        )}
                      </article>
                    ))
                  ) : (
                    <p className="empty-copy">{t("noApprovedRules")}</p>
                  )}
                </div>
              </section>
            ) : (
              <section className="approval-panel direction-tab-panel">
                {activeProposedRule ? (
                  <>
                    {isEditingActiveRule ? (
                      renderRuleEditForm(activeProposedRule)
                    ) : (
                      <>
                        <h2>{activeProposedRule.title}</h2>
                        <p>{activeProposedRule.content}</p>
                        <div className="approval-actions">
                          {mode === "Learning" ? (
                            <button
                              onClick={() => handleRuleAction(activeProposedRule.id, "approve")}
                              type="button"
                            >
                              {t("approve")}
                            </button>
                          ) : null}
                          <button
                            className="secondary"
                            onClick={() => startRuleEdit(activeProposedRule)}
                            type="button"
                          >
                            {t("edit")}
                          </button>
                          <button
                            className="danger"
                            onClick={() => handleRuleAction(activeProposedRule.id, "reject")}
                            type="button"
                          >
                            {mode === "Learning" ? t("reject") : t("discardProposal")}
                          </button>
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <p className="empty-copy">{t("noProposedRules")}</p>
                )}
              </section>
            )}
          </div>

          {mode === "Learning" ? (
            <section className="rule-csv-panel" aria-label="Rule CSV actions">
              <div className="rule-csv-actions">
                <button onClick={handleExportRules} type="button">
                  {t("exportCsv")}
                </button>
                <label>
                  {t("importCsv")}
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
            </section>
          ) : null}
        </aside>
      </section>

      <button
        className="api-options-button"
        onClick={() => setIsApiOptionsOpen(true)}
        type="button"
      >
        {t("api")}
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
          t={t}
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

function AssistantAnswer({
  language,
  message,
  onDiscardProposal,
  onSubmitProposal,
  proposalStatus,
  t
}) {
  const [isOpen, setIsOpen] = useState(false);
  const summary = localizedValue(message.summary, language) ||
    stripMarkdown(localizedValue(message.text, language));
  const details = localizedValue(message.details, language) ||
    localizedValue(message.text, language);
  const evidence = message.evidence ?? [];
  const candidate = message.proposalCandidate;
  const canSubmitProposal =
    candidate && !proposalStatus && onSubmitProposal && onDiscardProposal;

  return (
    <div className="answer-card">
      <p className="answer-summary">{summary}</p>
      {canSubmitProposal ? (
        <section className="proposal-confirmation">
          <p>{t("proposalConfirmQuestion")}</p>
          <strong>{candidate.title}</strong>
          <div className="proposal-actions">
            <button
              onClick={() => onSubmitProposal(candidate, message.conversationId)}
              type="button"
            >
              {t("submitProposal")}
            </button>
            <button
              className="secondary"
              onClick={() => onDiscardProposal(candidate)}
              type="button"
            >
              {t("discardProposal")}
            </button>
          </div>
        </section>
      ) : null}
      {proposalStatus === "submitting" ? (
        <p className="proposal-status">{t("sending")}</p>
      ) : null}
      {proposalStatus === "submitted" ? (
        <p className="proposal-status">{t("proposalSubmitted")}</p>
      ) : null}
      <button
        className="details-toggle"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        {isOpen ? t("hideDetail") : t("showDetail")}
      </button>
      {isOpen ? (
        <div className="answer-details">
          {details ? <FormattedMarkdown text={details} /> : null}
          {evidence.length ? (
            <section className="evidence-list">
              <p className="section-label">{t("evidence")}</p>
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
  onReindex,
  t
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-label={t("apiOptions")}
        aria-modal="true"
        className="api-modal"
        role="dialog"
      >
        <header className="api-modal-header">
          <div>
            <p className="section-label">{t("apiOptions")}</p>
            <h2>{t("providerKeys")}</h2>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            {t("close")}
          </button>
        </header>

        <div className="api-form">
          <section className="api-provider-card">
            <div className="api-provider-header">
              <div>
                <p className="section-label">Gemini</p>
                <h3>{t("generationModel")}</h3>
              </div>
              <button
                disabled={isTestingApi}
                onClick={() => onProbe("gemini")}
                type="button"
              >
                {t("test")}
              </button>
            </div>
            <label>
              {t("apiKey")}
              <input
                autoComplete="off"
                onChange={(event) => onChange("geminiApiKey", event.target.value)}
                placeholder="AIza..."
                type="password"
                value={apiSettings.geminiApiKey}
              />
            </label>
            <label>
              {t("model")}
              <select
                onChange={(event) => onChange("geminiModel", event.target.value)}
                value={apiSettings.geminiModel}
              >
                <option value="gemini-3.1-flash-lite-preview">
                  gemini-3.1-flash-lite-preview
                </option>
                <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash</option>
              </select>
            </label>
          </section>

          <section className="api-provider-card">
            <div className="api-provider-header">
              <div>
                <p className="section-label">Pinecone</p>
                <h3>{t("vectorIndex")}</h3>
              </div>
              <button
                disabled={isTestingApi}
                onClick={() => onProbe("pinecone")}
                type="button"
              >
                {t("test")}
              </button>
            </div>
            <label>
              {t("apiKey")}
              <input
                autoComplete="off"
                onChange={(event) => onChange("pineconeApiKey", event.target.value)}
                placeholder="pcsk_..."
                type="password"
                value={apiSettings.pineconeApiKey}
              />
            </label>
            <label>
              {t("indexHost")}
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
              {t("syncChangedD1Data")}
            </button>
          </section>
        </div>

        <p className="api-cache-note">
          {t("apiCacheNote")}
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
