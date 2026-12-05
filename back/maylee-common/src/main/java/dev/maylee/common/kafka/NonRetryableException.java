package dev.maylee.common.kafka;

/**
 * Message qui échouera toujours (donnée invalide) : le retenter ne sert à rien, il part directement en DLT.
 */
public class NonRetryableException extends RuntimeException {

    public NonRetryableException(String message) {
        super(message);
    }
}
