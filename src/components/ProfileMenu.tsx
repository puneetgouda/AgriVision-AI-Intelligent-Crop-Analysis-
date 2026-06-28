import { LogOut } from 'lucide-react';
import { useAuth } from '../lib/auth';

type ProfileMenuProps = {
  open: boolean;
  onClose: () => void;
};

export default function ProfileMenu({ open, onClose }: ProfileMenuProps) {
  const { user, signOut } = useAuth();

  if (!open) return null;

  const profileName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const userEmail = user?.email || 'Not signed in';

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />
      <div className="absolute right-0 top-full mt-2 w-64 card p-4 shadow-lg z-50 animate-fade-in">
        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold text-lg">
            {profileName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-display font-semibold text-gray-900 text-sm">{profileName}</p>
            <p className="text-xs text-gray-500">{userEmail}</p>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 font-medium text-sm rounded-xl hover:bg-red-100 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </>
  );
}
