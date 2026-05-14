<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;

class MessageUnsent implements ShouldBroadcast
{
    use InteractsWithSockets, SerializesModels;

    public $message; // the full message object

    public function __construct(Message $message)
    {
        // Load sender and receiver info for frontend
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
        ];
    }
}
