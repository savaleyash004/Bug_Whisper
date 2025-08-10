
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bug, User, LogOut, Settings, Home, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out successfully",
        description: "You have been logged out.",
      });
      navigate('/');
    } catch (error) {
      toast({
        title: "Error signing out",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <Bug className="h-8 w-8 text-purple-400" />
              <span className="ml-2 text-xl font-bold text-white">BugWhisperer</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost" className="text-slate-300 hover:text-white">
                    <Home className="w-4 h-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <Link to="/submit">
                  <Button variant="ghost" className="text-slate-300 hover:text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Submit Bug
                  </Button>
                </Link>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" className="text-slate-300 hover:text-white">
                    <User className="w-4 h-4 mr-2" />
                    {user.user_metadata?.full_name || user.email}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    className="text-slate-300 hover:text-white"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link to="/submit" className="text-slate-300 hover:text-white transition-colors">
                  Submit Bug
                </Link>
                <Link to="/auth">
                  <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
