import { addRemarkAction } from "@/app/actions/issues";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function RemarkForm({ issueId }: { issueId: string }) {
  return (
    <form action={addRemarkAction} className="space-y-4">
      <input type="hidden" name="issueId" value={issueId} />
      <div className="space-y-2">
        <Label htmlFor="message">Developer log / work remark</Label>
        <Textarea
          id="message"
          name="message"
          rows={5}
          placeholder="Document implementation progress, blockers, deployment notes, or QA findings."
        />
      </div>
      <Button type="submit">Add Remark</Button>
    </form>
  );
}
