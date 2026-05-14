<?php

namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class UserTyping implements ShouldBroadcast
{
    public $from_id;
    public $to_id;

    public function __construct($from_id, $to_id)
    {
        $this->from_id = $from_id;
        $this->to_id = $to_id;
    }

    public function broadcastOn()
    {
        return new PrivateChannel('typing.' . $this->to_id);
    }
}
