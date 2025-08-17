"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import fetcher from "@/lib/api";
import { Lead, Insight, Template } from "@/types";
import { Button } from "@/components/shared/button";
import { Input } from "@/components/shared/input";
import { Textarea } from "@/components/shared/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/shared/card";

export default function LeadDetailPage() {
  const [lead, setLead] = useState<Lead | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [newInsightUrl, setNewInsightUrl] = useState("");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [populatedSubject, setPopulatedSubject] = useState("");
  const [populatedBody, setPopulatedBody] = useState("");
  const params = useParams();
  const leadId = params.leadId as string;

  const fetchLead = useCallback(async () => {
    try {
      const data = await fetcher(`/api/v1/leads/${leadId}`);
      setLead(data);
    } catch (error) {
      console.error("Failed to fetch lead", error);
    }
  }, [leadId]);

  const fetchInsights = useCallback(async () => {
    try {
      const data = await fetcher(`/api/v1/leads/${leadId}/insights`);
      setInsights(data);
    } catch (error) {
      console.error("Failed to fetch insights", error);
    }
  }, [leadId]);

  useEffect(() => {
    if (leadId) {
      fetchLead();
      fetchInsights();
    }
  }, [leadId, fetchLead, fetchInsights]);

  const handleAddInsight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInsightUrl) return;

    try {
      await fetcher(`/api/v1/leads/${leadId}/insights`, {
        method: "POST",
        body: JSON.stringify({ url: newInsightUrl }),
      });
      setNewInsightUrl("");
      fetchInsights();
    } catch (error) {
      console.error("Failed to add insight", error);
    }
  };

  const handlePrepareOutreach = async () => {
    if (!selectedTemplate) return;

    try {
      const data = await fetcher(`/api/v1/outreach/prepare`, {
        method: "POST",
        body: JSON.stringify({
          lead_id: leadId,
          template_id: selectedTemplate,
        }),
      });
      setPopulatedSubject(data.subject);
      setPopulatedBody(data.body);
    } catch (error) {
      console.error("Failed to prepare outreach", error);
    }
  };

  if (!lead) {
    return <div>Loading...</div>;
  }

  return (
    <main className="container mx-auto p-8">
      <h1 className="text-4xl font-bold">{lead.person_name || "Lead Details"}</h1>
      <p className="mt-2 text-lg text-gray-600">
        <a
          href={lead.linkedin_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:underline"
        >
          LinkedIn Profile
        </a>
      </p>
      <p className="mt-1 text-md text-gray-500">
        Company: {lead.company_name || "N/A"}
      </p>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Manual Insight Generation</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddInsight} className="flex gap-2">
              <Input
                type="url"
                placeholder="Enter Article URL"
                value={newInsightUrl}
                onChange={(e) => setNewInsightUrl(e.target.value)}
                className="flex-grow"
              />
              <Button type="submit">Generate Insight</Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold">Insights</h2>
        <div className="mt-4 grid gap-4">
          {insights.length > 0 ? (
            insights.map((insight) => (
              <Card key={insight.id || insight._id || `insight-${insights.indexOf(insight)}`}>
                <CardHeader>
                  <CardTitle>{insight.type}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{insight.content}</p>
                  {insight.source_url && (
                    <a
                      href={insight.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-500 hover:underline mt-2 block"
                    >
                      Source
                    </a>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <p>No insights generated yet.</p>
          )}
        </div>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Outreach</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-2 mb-4">
              <select
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="border p-2 rounded w-full"
              >
                <option value="">Select a template</option>
                {templates.map((template) => (
                  <option key={template._id} value={template._id}>
                    {template.name}
                  </option>
                ))}
              </select>
              <Button onClick={handlePrepareOutreach}>Prepare</Button>
            </div>
            {populatedSubject && (
              <div className="space-y-4">
                <Input value={populatedSubject} readOnly />
                <Textarea value={populatedBody} readOnly className="h-48" />
                <div className="flex space-x-2">
                  <Button
                    onClick={() =>
                      navigator.clipboard.writeText(populatedSubject)
                    }
                  >
                    Copy Subject
                  </Button>
                  <Button
                    onClick={() => navigator.clipboard.writeText(populatedBody)}
                  >
                    Copy Body
                  </Button>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(
                      populatedSubject
                    )}&body=${encodeURIComponent(populatedBody)}`}
                  >
                    <Button>Open in Email Client</Button>
                  </a>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}