package com.example.demo.chatbot.dto;

/**
 * DTO de réponse du chatbot — version enrichie avec métadonnées RAG.
 * Remplace le ChatResponse existant (même package, même nom).
 */
public class ChatResponse {

    private String  reply;
    private boolean offTopic;
    private String  error;

    /* ── Métadonnées RAG (nouveaux champs) ── */
    private boolean ragUsed  = false;  // true si la réponse provient du RAG
    private double  ragScore = 0.0;    // score de similarité cosinus [0-1]

    public ChatResponse() {}

    public ChatResponse(String reply, boolean offTopic) {
        this.reply    = reply;
        this.offTopic = offTopic;
    }

    public static ChatResponse offTopic() {
        return new ChatResponse(
            "Je suis spécialisé uniquement en cybersécurité. " +
            "Posez-moi des questions sur la sécurité informatique, les menaces, " +
            "la cryptographie ou la protection des données.",
            true
        );
    }

    public static ChatResponse errorFallback() {
        ChatResponse r = new ChatResponse();
        r.error = "Le service est temporairement indisponible. Veuillez réessayer.";
        r.reply = "Je rencontre actuellement des difficultés techniques. " +
                  "Reformulez votre question dans quelques instants.";
        return r;
    }

    // ─── Getters / Setters ───────────────────────────────────────────────────

    public String  getReply()                { return reply; }
    public void    setReply(String reply)    { this.reply = reply; }

    public boolean isOffTopic()              { return offTopic; }
    public void    setOffTopic(boolean b)    { this.offTopic = b; }

    public String  getError()               { return error; }
    public void    setError(String error)   { this.error = error; }

    public boolean isRagUsed()              { return ragUsed; }
    public void    setRagUsed(boolean b)    { this.ragUsed = b; }

    public double  getRagScore()            { return ragScore; }
    public void    setRagScore(double s)    { this.ragScore = s; }
}
