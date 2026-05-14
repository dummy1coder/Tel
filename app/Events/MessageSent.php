<?php 

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;

class MessageSent implements ShouldBroadcast
{
    use InteractsWithSockets, SerializesModels;

    public $message;

    public function __construct(Message $message)
    {
        // Ensure sender/receiver info is loaded
        $this->message = $message->load('sender:id,full_name', 'receiver:id,full_name');
    }

    // Broadcast to both sender and receiver private channels
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('conversation.' . $this->message->sender_id),
            new PrivateChannel('conversation.' . $this->message->receiver_id),
        ];
    }

    public function broadcastWith(): array
{
    return [
        'id' => $this->message->id,
        'sender_id' => $this->message->sender_id,
        'sender_name' => $this->message->sender->full_name,
        'receiver_id' => $this->message->receiver_id,
        'receiver_name' => $this->message->receiver->full_name,
        'content' => $this->message->content,
        'image' => $this->message->image,
        'is_read' => $this->message->is_read,
        'created_at' => $this->message->created_at->toISOString(),
    ];
}

}
