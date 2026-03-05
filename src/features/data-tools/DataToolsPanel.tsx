import { useRef } from "react";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import { dataToolsRepo } from "../../shared/storage/repositories";
import { Button, Card } from "../../shared/ui";

export function DataToolsPanel() {
  const { refreshUser } = useAuth();
  const { pushToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleReset = () => {
    dataToolsRepo.resetAll();
    refreshUser();
    pushToast("Local data reset and reseeded.");
  };

  const handleExport = () => {
    const data = dataToolsRepo.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "internhub-local-data.json";
    anchor.click();
    URL.revokeObjectURL(url);
    pushToast("Dataset exported.");
  };

  const handleImportClick = () => {
    fileRef.current?.click();
  };

  const handleImportFile: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = dataToolsRepo.importAll(parsed);
      if (!result.ok) {
        pushToast(result.error ?? "Import failed.", "error");
      } else {
        refreshUser();
        pushToast("Dataset imported.");
      }
    } catch {
      pushToast("Import failed: invalid JSON file.", "error");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <Card>
      <h3 className="mb-2 text-base font-semibold text-slate-100">Local Data Tools</h3>
      <p className="mb-3 text-xs text-slate-400">
        Use these utilities during review to reset, export, or import localStorage data.
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={handleExport}>
          Export JSON
        </Button>
        <Button variant="outline" onClick={handleImportClick}>
          Import JSON
        </Button>
        <Button variant="danger" onClick={handleReset}>
          Reset + Reseed
        </Button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleImportFile}
      />
    </Card>
  );
}
