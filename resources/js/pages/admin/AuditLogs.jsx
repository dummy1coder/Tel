import { useEffect, useState } from "react";
import api from "../../utils/api";

export default function AuditLogTable() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/audit-logs")
      .then((res) => {
        setLogs(res.data.logs ?? res.data ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="p-4">Loading audit logs...</p>;
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Admin Audit Logs</h2>

      <div className="overflow-x-auto bg-white border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-200 text-left">
            <tr>
              <th className="p-2 border">Admin</th>
              <th className="p-2 border">Action</th>
              <th className="p-2 border">Target</th>
              <th className="p-2 border">Details (Reason / Changes)</th>
              <th className="p-2 border">IP</th>
              <th className="p-2 border">Device</th>
              <th className="p-2 border">Time</th>
            </tr>
          </thead>

          <tbody>
            {logs.length === 0 && (
              <tr>
                <td colSpan={7} className="p-4 text-center text-gray-500">
                  No audit logs found.
                </td>
              </tr>
            )}

            {logs.map((log) => (
              <tr key={log.id} className="border-b align-top">
                <td className="p-2 border font-medium">
                  {log.admin?.full_name ?? `Admin #${log.admin_id}`}
                </td>

                <td className="p-2 border text-blue-700 font-semibold">
                  {log.action}
                </td>

                <td className="p-2 border">
                  {log.target_type ?? "—"}{" "}
                  {log.target_id ? `#${log.target_id}` : ""}
                </td>

                <td className="p-2 border">
                  {log.changes ? (
                    <pre className="text-xs bg-gray-50 p-2 rounded whitespace-pre-wrap">
                      {JSON.stringify(log.changes, null, 2)}
                    </pre>
                  ) : (
                    <span className="text-gray-400">No details</span>
                  )}
                </td>

                {/* IP */}
                <td className="p-2 border">{log.ip_address ?? "N/A"}</td>

                {/* Device */}
                <td className="p-2 border max-w-xs truncate">
                  {log.device_info ?? "N/A"}
                </td>

                {/* Time */}
                <td className="p-2 border whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
