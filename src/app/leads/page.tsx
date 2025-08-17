"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import fetcher from "@/lib/api";
import { Button } from "@/components/shared/button";
import { Input } from "@/components/shared/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/shared/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shared/dialog";
import { Textarea } from "@/components/shared/textarea";

// Define Lead type locally since @/types might not exist
interface Lead {
  id?: string;
  linkedin_url: string;
  status: string;
  created_at?: string;
}

export default function LeadsPage() {
  const { user, loading } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [newLeadUrl, setNewLeadUrl] = useState("");
  const [bulkLeadUrls, setBulkLeadUrls] = useState("");
  const [isBulkAddOpen, setIsBulkAddOpen] = useState(false);
  const router = useRouter();

  const fetchLeads = useCallback(async (): Promise<void> => {
    try {
      const data = await fetcher("/api/v1/leads/");
      setLeads(data);
    } catch (error) {
      console.error("Failed to fetch leads", error);
      // For now, set empty array if endpoint doesn't exist
      setLeads([]);
    }
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (user && !isBulkAddOpen) {
      fetchLeads();
      interval = setInterval(() => {
        fetchLeads().catch(console.error);
      }, 5000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [user, isBulkAddOpen, fetchLeads]);

  const handleAddLead = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!newLeadUrl) return;

    try {
      await fetcher("/api/v1/leads/", {
        method: "POST",
        body: JSON.stringify({
          linkedin_url: newLeadUrl,
        }),
      });
      setNewLeadUrl("");
      await fetchLeads();
      alert("Lead added successfully!");
    } catch (error: any) {
      console.error("Failed to add lead", error);
      alert(`Failed to add lead: ${error.info?.detail || "Unknown error"}`);
    }
  };

  const handleDeleteLead = async (leadId: string): Promise<void> => {
    try {
      await fetcher(`/api/v1/leads/${leadId}`, {
        method: "DELETE",
      });
      await fetchLeads();
      alert("Lead deleted successfully!");
    } catch (error) {
      console.error("Failed to delete lead", error);
      alert("Failed to delete lead.");
    }
  };

  const handleBulkAddLeads = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const urls = bulkLeadUrls.split("\n").filter((url) => url.trim() !== "");
    if (urls.length === 0) return;

    try {
      await fetcher("/api/v1/leads/bulk/", {
        method: "POST",
        body: JSON.stringify({ urls }),
      });
      setBulkLeadUrls("");
      setIsBulkAddOpen(false);
      console.log("Bulk lead processing started");
    } catch (error) {
      console.error("Failed to bulk add leads", error);
    }
  };

  // Helper function to handle delete with proper error handling
  const handleDeleteClick = (leadId: string | undefined) => {
    if (leadId && typeof leadId === 'string') {
      handleDeleteLead(leadId).catch((error) => {
        console.error("Delete failed:", error);
      });
    }
  };

  if (loading || !user) {
    return <div>Loading...</div>;
  }

  return (
    <main className="container mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-4xl font-bold">My Leads</h1>
          <p className="mt-2 text-lg text-gray-600">Manage your prospect list</p>
        </div>
        <Link href="/dashboard">
          <Button variant="outline">← Back to Dashboard</Button>
        </Link>
      </div>

      <div className="mt-8">
        <form onSubmit={handleAddLead} className="flex gap-2">
          <Input
            type="url"
            placeholder="Enter LinkedIn Profile URL"
            value={newLeadUrl}
            onChange={(e) => setNewLeadUrl(e.target.value)}
            className="flex-grow"
          />
          <Button type="submit">Add Lead</Button>
          <Dialog open={isBulkAddOpen} onOpenChange={setIsBulkAddOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">Add Multiple Leads</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Multiple Leads</DialogTitle>
                <DialogDescription>
                  Paste a list of LinkedIn URLs below (one per line).
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleBulkAddLeads}>
                <Textarea
                  placeholder="https://www.linkedin.com/company/openai/&#10;https://www.linkedin.com/company/google/"
                  value={bulkLeadUrls}
                  onChange={(e) => setBulkLeadUrls(e.target.value)}
                  className="min-h-[150px]"
                />
                <DialogFooter className="mt-4">
                  <Button type="submit">Submit Leads</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </form>
      </div>

      <div className="mt-8">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>LinkedIn URL</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead, index) => (
              <TableRow key={lead.id || `lead-${index}`}>
                <TableCell>
                  <Link href={`/leads/${lead.id || ''}`} className="hover:underline">
                    {lead.linkedin_url}
                  </Link>
                </TableCell>
                <TableCell>{lead.status}</TableCell>
                <TableCell>
                  {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'N/A'}
                </TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete the lead.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteClick(lead.id)}
                        >
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </main>
  );
}