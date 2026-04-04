import { getDb } from "@/lib/mongodb";

export type EkinpayScope = "company" | "superadmin";

type PersistSnapshotInput = {
  scope: EkinpayScope;
  resource: string;
  endpoint: string;
  data: unknown;
  meta?: Record<string, unknown> | null;
  message?: string;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sourceIdForRecord(record: Record<string, unknown>, fallback: string) {
  const candidate =
    record.id ??
    record._id ??
    record.uuid ??
    record.code ??
    record.key ??
    record.username ??
    fallback;

  return String(candidate);
}

function deriveMetrics(data: unknown) {
  if (Array.isArray(data)) {
    return {
      count: data.length,
      amountTotal: data.reduce((sum, item) => {
        if (!isObject(item)) {
          return sum;
        }

        const amount =
          item.amount ??
          item.amountPaid ??
          item.price ??
          item.value ??
          item.total ??
          0;

        return sum + (Number(amount) || 0);
      }, 0),
    };
  }

  return {
    count: data ? 1 : 0,
  };
}

export async function persistEkinpaySnapshot({
  scope,
  resource,
  endpoint,
  data,
  meta,
  message,
}: PersistSnapshotInput) {
  const db = await getDb();
  const snapshots = db.collection("ekinpaySnapshots");
  const syncState = db.collection("ekinpaySyncState");
  const syncedAt = new Date().toISOString();
  const metrics = deriveMetrics(data);

  if (Array.isArray(data)) {
    const records = data.filter((item): item is Record<string, unknown> => isObject(item));

    if (records.length) {
      await snapshots.bulkWrite(
        records.map((item, index) => ({
          updateOne: {
            filter: {
              scope,
              resource,
              sourceId: sourceIdForRecord(item, `${endpoint}:${index}`),
            },
            update: {
              $set: {
                scope,
                resource,
                sourceId: sourceIdForRecord(item, `${endpoint}:${index}`),
                sourceEndpoint: endpoint,
                data: item,
                syncedAt,
                updatedAt: syncedAt,
              },
              $setOnInsert: {
                createdAt: syncedAt,
              },
            },
            upsert: true,
          },
        })),
        { ordered: false }
      );
    }
  } else if (isObject(data)) {
    const sourceId = sourceIdForRecord(data, endpoint);
    await snapshots.updateOne(
      {
        scope,
        resource,
        sourceId,
      },
      {
        $set: {
          scope,
          resource,
          sourceId,
          sourceEndpoint: endpoint,
          data,
          syncedAt,
          updatedAt: syncedAt,
        },
        $setOnInsert: {
          createdAt: syncedAt,
        },
      },
      { upsert: true }
    );
  }

  await syncState.updateOne(
    {
      scope,
      resource,
      endpoint,
    },
    {
      $set: {
        scope,
        resource,
        endpoint,
        syncedAt,
        meta: meta ?? undefined,
        message: message ?? undefined,
        metrics,
        updatedAt: syncedAt,
      },
      $setOnInsert: {
        createdAt: syncedAt,
      },
    },
    { upsert: true }
  );
}
