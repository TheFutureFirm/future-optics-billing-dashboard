import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { toPublicId } from "@/lib/community-chat";
import { publishSupportEvent } from "@/lib/support-realtime";

export const dynamic = "force-dynamic";

const MOCK_THREADS = [
  {
    id: "mock-thread-001",
    subject: "Cannot connect to M-Pesa gateway",
    preview: "Payments are failing since this morning. The API returns a 504 timeout every time.",
    unread: 3,
    status: "open",
    priority: "high",
    companyName: "Imara Networks",
    updatedAt: new Date(Date.now() - 12 * 60000).toISOString(),
    createdAt: new Date(Date.now() - 90 * 60000).toISOString(),
    createdBy: { id: "u1", username: "imara_admin", fullName: "James Wanjiku" },
  },
  {
    id: "mock-thread-002",
    subject: "Monthly invoice has wrong VAT amount",
    preview: "Our last invoice shows 18% VAT but it should be 16% per the new regulation.",
    unread: 1,
    status: "open",
    priority: "medium",
    companyName: "Sokonet ISP",
    updatedAt: new Date(Date.now() - 45 * 60000).toISOString(),
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    createdBy: { id: "u2", username: "soko_finance", fullName: "Amina Odhiambo" },
  },
  {
    id: "mock-thread-003",
    subject: "Customer import CSV not working",
    preview: "Uploaded a 2,400 row CSV and only 12 rows were imported. No error shown.",
    unread: 0,
    status: "open",
    priority: "medium",
    companyName: "Nexus Networks",
    updatedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    createdBy: { id: "u3", username: "nexus_ops", fullName: "David Kamau" },
  },
  {
    id: "mock-thread-004",
    subject: "Request to upgrade to Enterprise plan",
    preview: "We need SSO and API access. When can the upgrade be processed?",
    unread: 0,
    status: "resolved",
    priority: "low",
    companyName: "SafariNet Ltd",
    updatedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    createdBy: { id: "u4", username: "safari_cto", fullName: "Grace Muthoni" },
  },
];

const MOCK_MESSAGES: Record<string, object[]> = {
  "mock-thread-001": [
    {
      id: "msg-001-1", threadId: "mock-thread-001", from: "user",
      text: "Hi, our M-Pesa integration has been failing since 8am today. Customers are unable to complete payments. Getting a 504 timeout on every transaction.",
      createdAt: new Date(Date.now() - 80 * 60000).toISOString(), read: true,
      author: { id: "u1", username: "imara_admin", fullName: "James Wanjiku" }, isOwn: false,
    },
    {
      id: "msg-001-2", threadId: "mock-thread-001", from: "support",
      text: "Hello James, thank you for reaching out. We are aware of intermittent M-Pesa gateway issues this morning. Our technical team is actively investigating. Can you share the transaction reference IDs so we can trace them?",
      createdAt: new Date(Date.now() - 70 * 60000).toISOString(), read: true,
      author: { id: "admin", username: "support_agent", fullName: "Support Agent" }, isOwn: true,
    },
    {
      id: "msg-001-3", threadId: "mock-thread-001", from: "user",
      text: "Transaction refs: TXN-20240401-8872, TXN-20240401-8901, TXN-20240401-8934. These are all from customers in Nairobi region.",
      createdAt: new Date(Date.now() - 55 * 60000).toISOString(), read: true,
      author: { id: "u1", username: "imara_admin", fullName: "James Wanjiku" }, isOwn: false,
    },
    {
      id: "msg-001-4", threadId: "mock-thread-001", from: "user",
      text: "Any update? We are losing revenue every minute this is down.",
      createdAt: new Date(Date.now() - 12 * 60000).toISOString(), read: false,
      author: { id: "u1", username: "imara_admin", fullName: "James Wanjiku" }, isOwn: false,
    },
  ],
  "mock-thread-002": [
    {
      id: "msg-002-1", threadId: "mock-thread-002", from: "user",
      text: "Our February invoice (INV-2024-0089) shows 18% VAT but Kenya Revenue Authority changed it to 16% from January 1st. Please reissue the correct invoice.",
      createdAt: new Date(Date.now() - 4 * 3600000).toISOString(), read: true,
      author: { id: "u2", username: "soko_finance", fullName: "Amina Odhiambo" }, isOwn: false,
    },
    {
      id: "msg-002-2", threadId: "mock-thread-002", from: "support",
      text: "Hello Amina, I've flagged this to our billing team. We will update the VAT rate in your account settings and reissue the invoice within 24 hours. Apologies for the inconvenience.",
      createdAt: new Date(Date.now() - 3.5 * 3600000).toISOString(), read: true,
      author: { id: "admin", username: "support_agent", fullName: "Support Agent" }, isOwn: true,
    },
    {
      id: "msg-002-3", threadId: "mock-thread-002", from: "user",
      text: "Thank you. Please also check invoices for January — same rate was applied.",
      createdAt: new Date(Date.now() - 45 * 60000).toISOString(), read: false,
      author: { id: "u2", username: "soko_finance", fullName: "Amina Odhiambo" }, isOwn: false,
    },
  ],
  "mock-thread-003": [
    {
      id: "msg-003-1", threadId: "mock-thread-003", from: "user",
      text: "We tried importing 2,400 customers via CSV. The upload completed but only 12 records appeared in the system. No error messages were shown.",
      createdAt: new Date(Date.now() - 8 * 3600000).toISOString(), read: true,
      author: { id: "u3", username: "nexus_ops", fullName: "David Kamau" }, isOwn: false,
    },
    {
      id: "msg-003-2", threadId: "mock-thread-003", from: "support",
      text: "David, I've reproduced the issue in our staging environment. It appears there's a row limit bug introduced in the latest CSV parser update. Our engineering team has been alerted.",
      createdAt: new Date(Date.now() - 6 * 3600000).toISOString(), read: true,
      author: { id: "admin", username: "support_agent", fullName: "Support Agent" }, isOwn: true,
    },
  ],
  "mock-thread-004": [
    {
      id: "msg-004-1", threadId: "mock-thread-004", from: "user",
      text: "We would like to upgrade to the Enterprise plan. We specifically need SSO integration and programmatic API access for our billing automation.",
      createdAt: new Date(Date.now() - 48 * 3600000).toISOString(), read: true,
      author: { id: "u4", username: "safari_cto", fullName: "Grace Muthoni" }, isOwn: false,
    },
    {
      id: "msg-004-2", threadId: "mock-thread-004", from: "support",
      text: "Hello Grace! Enterprise upgrades include SSO (SAML 2.0 + OIDC) and full REST API access with dedicated rate limits. I've sent a pricing proposal to your email. The upgrade can be processed same business day once approved.",
      createdAt: new Date(Date.now() - 46 * 3600000).toISOString(), read: true,
      author: { id: "admin", username: "support_agent", fullName: "Support Agent" }, isOwn: true,
    },
    {
      id: "msg-004-3", threadId: "mock-thread-004", from: "user",
      text: "Approved. Please proceed with the upgrade.",
      createdAt: new Date(Date.now() - 44 * 3600000).toISOString(), read: true,
      author: { id: "u4", username: "safari_cto", fullName: "Grace Muthoni" }, isOwn: false,
    },
    {
      id: "msg-004-4", threadId: "mock-thread-004", from: "support",
      text: "Upgrade completed! SafariNet is now on the Enterprise plan. Your API keys have been provisioned and SSO docs sent to your CTO email. ✓ RESOLVED",
      createdAt: new Date(Date.now() - 24 * 3600000).toISOString(), read: true,
      author: { id: "admin", username: "support_agent", fullName: "Support Agent" }, isOwn: true,
    },
  ],
};

export async function GET(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const db = await getDb();
    const { searchParams } = new URL(req.url);
    const requestedThreadId = searchParams.get("threadId");

    const rawThreads = await db.collection("supportThreads").find({}).sort({ updatedAt: -1, createdAt: -1 }).limit(100).toArray();

    // Inject mock data when DB is empty
    const threads = rawThreads.length > 0 ? rawThreads.map((thread) => ({
      id: toPublicId(thread._id) || String(thread.id || ""),
      subject: thread.subject,
      preview: thread.preview || "",
      unread: Number(thread.unread || 0),
      status: thread.status || "open",
      priority: thread.priority || "medium",
      companyName: thread.createdBy?.fullName ? `${thread.createdBy.fullName}'s Company` : "Unknown",
      updatedAt: thread.updatedAt || thread.createdAt,
      createdAt: thread.createdAt,
      createdBy: thread.createdBy,
    })) : MOCK_THREADS;

    const activeThreadId = requestedThreadId && threads.some((thread) => thread.id === requestedThreadId)
      ? requestedThreadId
      : threads[0]?.id || null;

    let rawMessages: object[] = [];
    if (activeThreadId) {
      // If using mock data, return mock messages
      if (rawThreads.length === 0) {
        rawMessages = MOCK_MESSAGES[activeThreadId] || [];
      } else {
        rawMessages = await db.collection("supportMessages").find({ threadId: activeThreadId }).sort({ createdAt: 1 }).limit(200).toArray();
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        currentUser,
        canReplyAsSupport: true,
        activeThreadId,
        threads,
        messages: rawMessages.map((message: any) => {
          const isOwn = message.isOwn !== undefined
            ? message.isOwn
            : String(message.author?.id) === String(currentUser.id);
          return {
            id: (message as any)._id ? toPublicId((message as any)._id) : (message as any).id,
            threadId: (message as any).threadId,
            from: (message as any).from,
            text: (message as any).text,
            attachments: Array.isArray((message as any).attachments) ? (message as any).attachments : [],
            createdAt: (message as any).createdAt,
            read: Boolean((message as any).read),
            author: isOwn
              ? { id: currentUser.id, username: currentUser.username, fullName: currentUser.fullName }
              : (message as any).author,
            isOwn,
          };
        }),
      },
      message: "Support chat loaded successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load support chat";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}


export async function POST(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const body = await req.json().catch(() => ({}));
    const subject = String(body.subject || "Quick Support Chat").trim().slice(0, 120) || "Quick Support Chat";
    const now = new Date().toISOString();
    const payload = {
      subject,
      preview: "",
      unread: 0,
      status: "open",
      createdBy: {
        id: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
      },
      createdAt: now,
      updatedAt: now,
    };

    const db = await getDb();
    const result = await db.collection("supportThreads").insertOne(payload);
    const thread = { id: result.insertedId.toHexString(), ...payload };

    publishSupportEvent({
      type: "thread.created",
      threadId: thread.id,
      payload: thread,
      occurredAt: now,
    });

    return NextResponse.json({
      success: true,
      data: thread,
      message: "Support thread created",
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create support thread";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
