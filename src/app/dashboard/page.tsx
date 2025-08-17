"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import fetcher from "@/lib/api";
import { Button } from "@/components/shared/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/table";

// Define Lead type locally
interface Lead {
  id?: string;
  linkedin_url: string;
  status: string;
  created_at?: string;
}

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const router = useRouter();

  const fetchLeads = useCallback(async (): Promise<void> => {
    try {
      const data = await fetcher("/api/v1/leads/");
      setLeads(data);
    } catch (error) {
      console.error("Failed to fetch leads", error);
      setLeads([]);
    }
  }, []);

  // useEffect(() => {
  //  if (!loading && !user) {
  //     router.push("/login");
  //  }
  // }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchLeads();
    }
  }, [user, fetchLeads]);

 // if (loading || !user) {
 //   return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
 // }

  // Calculate stats
  const totalLeads = leads.length;
  const todaysLeads = leads.filter(lead => {
    if (!lead.created_at) return false;
    const today = new Date();
    const leadDate = new Date(lead.created_at);
    return leadDate.toDateString() === today.toDateString();
  }).length;

  const recentLeads = leads.slice(0, 5); // Show only 5 most recent

  return (
    <main className="container mx-auto p-8">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">
            Welcome back, {user?.name || user?.email || "User"}!
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Here's your Scout dashboard overview
          </p>
        </div>
        <Button onClick={logout} variant="outline" className="text-red-600 border-red-600 hover:bg-red-50">
          Logout
        </Button>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium opacity-90">Total Leads</h3>
              <p className="text-3xl font-bold">{totalLeads}</p>
              <p className="text-sm opacity-75 mt-1">Active prospects</p>
            </div>
            <div className="text-4xl opacity-75">👥</div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium opacity-90">Added Today</h3>
              <p className="text-3xl font-bold">{todaysLeads}</p>
              <p className="text-sm opacity-75 mt-1">New leads today</p>
            </div>
            <div className="text-4xl opacity-75">📈</div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium opacity-90">Success Rate</h3>
              <p className="text-3xl font-bold">--</p>
              <p className="text-sm opacity-75 mt-1">Coming soon</p>
            </div>
            <div className="text-4xl opacity-75">🎯</div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Quick Actions Card */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/search" className="block">
              <Button className="w-full justify-start text-left h-12 bg-blue-600 hover:bg-blue-700">
                <span className="mr-3 text-lg">🔍</span>
                Search for New Leads
              </Button>
            </Link>
            <Link href="/leads" className="block">
              <Button variant="outline" className="w-full justify-start text-left h-12 border-gray-300">
                <span className="mr-3 text-lg">📋</span>
                Manage All Leads ({totalLeads})
              </Button>
            </Link>
            <Link href="/analytics" className="block">
              <Button variant="outline" className="w-full justify-start text-left h-12 border-gray-300">
                <span className="mr-3 text-lg">📊</span>
                View Analytics
              </Button>
            </Link>
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
            {totalLeads > 0 && (
              <Link href="/leads">
                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-800">
                  View all →
                </Button>
              </Link>
            )}
          </div>
          
          {totalLeads === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🚀</div>
              <p className="font-medium">No leads yet!</p>
              <p className="text-sm mt-1">Start by searching for prospects or adding them manually.</p>
              <Link href="/search" className="inline-block mt-3">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentLeads.map((lead, index) => (
                <div key={lead.id || `recent-${index}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <Link href={`/leads/${lead.id || ''}`} className="block">
                      <p className="text-sm font-medium text-gray-900 truncate hover:text-blue-600">
                        {lead.linkedin_url}
                      </p>
                      <p className="text-xs text-gray-500">
                        {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'Recently added'}
                      </p>
                    </Link>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    lead.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {lead.status}
                  </span>
                </div>
              ))}
              {totalLeads > 5 && (
                <div className="text-center pt-2">
                  <Link href="/leads">
                    <Button variant="ghost" size="sm" className="text-blue-600">
                      View {totalLeads - 5} more leads →
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Summary */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow-md border">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">At a Glance</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-blue-600">{totalLeads}</p>
            <p className="text-sm text-gray-600">Total Leads</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-green-600">{todaysLeads}</p>
            <p className="text-sm text-gray-600">Added Today</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-purple-600">0</p>
            <p className="text-sm text-gray-600">Templates</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-orange-600">0</p>
            <p className="text-sm text-gray-600">Campaigns</p>
          </div>
        </div>
      </div>
    </main>
  );
}