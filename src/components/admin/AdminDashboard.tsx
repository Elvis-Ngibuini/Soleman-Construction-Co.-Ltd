'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import ReviewManagement from '@/components/admin/ReviewManagement';
import ServiceManagement from '@/components/admin/ServiceManagement';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LayoutDashboard, FileText, MessageSquare, Building } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="grid md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] gap-8">
      <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
        <Button
          variant={activeTab === 'dashboard' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('dashboard')}
          className="justify-start"
        >
          <LayoutDashboard className="mr-2 h-4 w-4" />
          Dashboard
        </Button>
        <Button
          variant={activeTab === 'services' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('services')}
          className="justify-start"
        >
          <Building className="mr-2 h-4 w-4" />
          Services
        </Button>
        <Button
          variant={activeTab === 'reviews' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('reviews')}
          className="justify-start"
        >
          <MessageSquare className="mr-2 h-4 w-4" />
          Reviews
        </Button>
        <Button
          variant={activeTab === 'estimates' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('estimates')}
          className="justify-start"
        >
          <FileText className="mr-2 h-4 w-4" />
          Estimate Requests
        </Button>
      </nav>

      <div className="grid gap-6">
        {activeTab === 'dashboard' && (
          <Card>
            <CardHeader>
              <CardTitle>Welcome, Admin!</CardTitle>
              <CardDescription>
                Select a section from the sidebar to manage your application content.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>This is the main dashboard area. You can add summary statistics or quick actions here.</p>
            </CardContent>
          </Card>
        )}
        {activeTab === 'services' && <ServiceManagement />}
        {activeTab === 'reviews' && <ReviewManagement />}
        {activeTab === 'estimates' && (
          <Card>
            <CardHeader>
              <CardTitle>Estimate Requests</CardTitle>
              <CardDescription>
                Manage all user-submitted construction estimate requests.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>Estimate request management is not yet implemented.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
