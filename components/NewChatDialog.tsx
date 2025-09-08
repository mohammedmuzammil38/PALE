"use client";
import { Doc } from "@/convex/_generated/dataModel";
import { ReactNode, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useChatContext } from "stream-chat-react";
import { useCreateNewChat } from "@/hooks/UseCreateNewChat";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import UserSearch from "@/components/UserSearch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";
import Image from "next/image";

export function NewChatDialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<Doc<"users">[]>([]);
  const [groupName, setGroupName] = useState("");
  const createNewChat = useCreateNewChat();
  const { user } = useUser();
  const { setActiveChannel } = useChatContext();

  const handleSelectUser = (user: Doc<"users">) => {
    // Avoid adding the same user twice
    if (selectedUsers.find((u) => u._id === user._id)) return;
    setSelectedUsers((prev) => [...prev, user]);
  };

  const removeUser = (userId: string) => {
    setSelectedUsers((prev) => prev.filter((user) => user._id !== userId));
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      // Reset form when dialog closes
      setSelectedUsers([]);
      setGroupName("");
    }
  };

  const handleCreateChat = async () => {
    if (selectedUsers.length === 0) return;
    
    try {
      const channel = await createNewChat({
        members: selectedUsers.map(u => u.userId),
        createdBy: user?.id || "",
        groupName: groupName || `Group chat (${selectedUsers.length + 1} members)`
      });
      
      if (channel) {
        setActiveChannel(channel);
        setOpen(false);
        setSelectedUsers([]);
        setGroupName("");
      }
    } catch (error) {
      console.error("Failed to create chat:", error);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Start a New Chat</DialogTitle>
          <DialogDescription>
            Search for users to start a conversation with
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <UserSearch onSelectUser={handleSelectUser} className="w-full" />

          {/* Selected Users */}
          {selectedUsers.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground">
                Selected Users ({selectedUsers.length})
              </h4>
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {selectedUsers.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between p-2 bg-muted/50 border border-border rounded-lg"
                  >
                    <div className="flex items-center space-x-2">
                      <Image
                        src={user.imageUrl}
                        alt={user.name}
                        width={24}
                        height={24}
                        className="h-6 w-6 rounded-full object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeUser(user._id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Group Name Input for Group Chats */}
          {selectedUsers.length > 1 && (
            <div className="space-y-2">
              <label
                htmlFor="groupName"
                className="text-sm font-medium text-foreground"
              >
                Group Name (Optional)
              </label>
              <Input
                id="groupName"
                type="text"
                placeholder="Enter a name for your group chat..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Leave empty to use default name: &quot;Group chat ({selectedUsers.length + 1} members)&quot;
              </p>
            </div>
          )}

          {/* Create Chat Button */}
          {selectedUsers.length > 0 && (
            <Button onClick={handleCreateChat} className="w-full">
              Start Chat
            </Button>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={selectedUsers.length === 0}
            onClick={handleCreateChat}
          >
            {selectedUsers.length > 1
              ? `Create Group Chat (${selectedUsers.length + 1} members)`
              : selectedUsers.length === 1
              ? "Start Chat"
              : "Create Chat"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}