import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Card, Modal, Form, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import UserHeader from "./UserHeader";
import { userContext } from "../context/userContext";
import { updateClaimAPI } from "../server/allAPI";
import SERVER_URL from "../server/server";

const headers = () => ({
  authorization: `Bearer ${sessionStorage.getItem("token")}`,
});
const approved = new Set(["approved", "handover_pending"]);
const statusStyle = (status) =>
  approved.has(status)
    ? "success"
    : status === "rejected" || status === "cancelled" || status === "revoked"
      ? "secondary"
      : status === "returned"
        ? "primary"
        : "warning";

export default function MyClaims() {
  const { user, allClaims, fetchAllClaims, loading } = useContext(userContext);
  const [tab, setTab] = useState("submitted");
  const [busy, setBusy] = useState("");
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState("");
  const submitted = useMemo(
    () =>
      allClaims.filter(
        (claim) =>
          String(claim.claimerId?._id || claim.claimerId) === String(user?._id),
      ),
    [allClaims, user?._id],
  );
  const received = useMemo(
    () =>
      allClaims.filter(
        (claim) =>
          String(claim.postId?.postedBy?._id || claim.postId?.postedBy) ===
          String(user?._id),
      ),
    [allClaims, user?._id],
  );
  const run = async (claim, action, why = "") => {
    setBusy(claim._id);
    try {
      await updateClaimAPI(claim._id, { action, reason: why }, headers());
      toast.success(
        action === "switch"
          ? "Approved claim changed"
          : `Claim ${action === "approve" ? "approved" : action === "reject" ? "rejected" : action === "cancel" ? "cancelled" : action}`,
      );
      setDialog(null);
      setReason("");
      await fetchAllClaims();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update claim");
    } finally {
      setBusy("");
    }
  };
  const decide = (claim, action) => {
    setDialog({ claim, action });
    setReason("");
  };
  const currentRows = tab === "submitted" ? submitted : received;
  const renderClaim = (claim, ownerView) => {
    const existingApproved = received.find(
      (other) =>
        String(other.postId?._id) === String(claim.postId?._id) &&
        approved.has(other.status),
    );
    const canSwitch =
      ownerView &&
      claim.status === "pending" &&
      existingApproved &&
      String(existingApproved._id) !== String(claim._id);
    return (
      <Card key={claim._id} className="h-100 shadow-sm">
        <Card.Body>
          <div className="d-flex gap-3">
            <img
              src={
                claim.postId?.postImage
                  ? `${SERVER_URL}/uploads/${claim.postId.postImage}`
                  : ""
              }
              alt=""
              width="76"
              height="76"
              className="rounded object-fit-cover"
            />
            <div className="min-width-0">
              <Card.Title>
                {claim.postId?.title || "Unavailable report"}
              </Card.Title>
              <div className="small text-muted">
                {claim.postId?.location} · Submitted{" "}
                {new Date(claim.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
          <p className="mt-3 mb-1">
            <strong>
              {ownerView
                ? `Claim from ${claim.claimerId?.username || "community member"}`
                : "Your claim"}
            </strong>
          </p>
          <p className="mb-2">{claim.message}</p>
          {ownerView && claim.verificationAnswers && (
            <div className="alert alert-info py-2">
              <strong>Private verification answers</strong>
              <p className="mb-0 mt-1">{claim.verificationAnswers}</p>
              {claim.evidence?.length > 0 && (
                <ul className="mb-0 mt-2">
                  {claim.evidence.map((entry, index) => (
                    <li key={`${index}-${entry}`}>{entry}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <span className={`badge text-bg-${statusStyle(claim.status)}`}>
            {claim.status?.replaceAll("_", " ")}
          </span>
          {claim.decisionReason && (
            <div className="small mt-2">
              <strong>Decision note:</strong> {claim.decisionReason}
            </div>
          )}
          {approved.has(claim.status) && (
            <div className="small mt-2">
              Handoff:{" "}
              {claim.handoff?.status?.replaceAll("_", " ") || "Not started"}
            </div>
          )}
        </Card.Body>
        <Card.Footer className="d-flex flex-wrap gap-2">
          {ownerView && claim.status === "pending" && (
            <>
              <Button
                disabled={Boolean(busy)}
                onClick={() => decide(claim, "approve")}
              >
                {busy === claim._id ? <Spinner size="sm" /> : "Approve claim"}
              </Button>
              <Button
                variant="outline-danger"
                disabled={Boolean(busy)}
                onClick={() => decide(claim, "reject")}
              >
                Reject
              </Button>
            </>
          )}
          {canSwitch && (
            <Button
              variant="warning"
              disabled={Boolean(busy)}
              onClick={() => decide(claim, "switch")}
            >
              Change approved claim
            </Button>
          )}
          {!ownerView && claim.status === "pending" && (
            <Button
              variant="outline-secondary"
              disabled={Boolean(busy)}
              onClick={() => run(claim, "cancel")}
            >
              Withdraw claim
            </Button>
          )}
          {claim.conversationId && (
            <Link
              className={`btn ${claim.conversationReadOnlyAt ? "btn-outline-secondary" : "btn-primary"}`}
              to={`/conversations/${claim.conversationId}`}
            >
              {claim.conversationReadOnlyAt
                ? "View conversation history"
                : "Open conversation and handoff"}
            </Link>
          )}
        </Card.Footer>
      </Card>
    );
  };
  return (
    <>
      <UserHeader />
      <main className="page-shell py-4">
        <h1 className="page-heading">Claims</h1>
        <p className="page-subtitle">
          Review ownership claims and coordinate item returns privately.
        </p>
        <div className="d-flex gap-2 mb-4 flex-wrap">
          <Button
            variant={tab === "submitted" ? "primary" : "outline-primary"}
            onClick={() => setTab("submitted")}
          >
            My claims
          </Button>
          <Button
            variant={tab === "received" ? "primary" : "outline-primary"}
            onClick={() => setTab("received")}
          >
            Received claims
          </Button>
        </div>
        {loading ? (
          <div className="text-center p-5">
            <Spinner />
          </div>
        ) : (
          <div className="row g-3">
            {currentRows.map((claim) => (
              <div className="col-md-6" key={claim._id}>
                {renderClaim(claim, tab === "received")}
              </div>
            ))}
            {currentRows.length === 0 && (
              <div className="empty-state">
                {tab === "submitted"
                  ? "You have not submitted any claims."
                  : "No one has claimed your found items yet."}
              </div>
            )}
          </div>
        )}
      </main>
      <Modal
        show={Boolean(dialog)}
        onHide={() => !busy && setDialog(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {dialog?.action === "switch"
              ? "Change approved claim?"
              : dialog?.action === "approve"
                ? "Approve this claim?"
                : "Reject this claim?"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {dialog?.action === "switch" ? (
            <p>
              The current claimant will lose approval and their conversation
              will become read-only. Any handoff that has not reached physical
              return will be cancelled. The previous message history is
              preserved. Explain why you are changing the decision.
            </p>
          ) : dialog?.action === "approve" ? (
            <p>
              Approval opens a private conversation with the claimant so you can
              coordinate a safe return. The item is not marked returned until
              both parties confirm the handoff.
            </p>
          ) : (
            <p>
              The claimant will be notified. Give a brief reason so they
              understand the decision.
            </p>
          )}
          {dialog?.action !== "approve" && (
            <>
              <Form.Label htmlFor="claim-decision-reason">
                Reason (required)
              </Form.Label>
              <Form.Control
                id="claim-decision-reason"
                as="textarea"
                rows={3}
                maxLength={1000}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />{" "}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setDialog(null)}
            disabled={Boolean(busy)}
          >
            Cancel
          </Button>
          <Button
            variant={
              dialog?.action === "switch"
                ? "warning"
                : dialog?.action === "approve"
                  ? "primary"
                  : "danger"
            }
            disabled={
              (dialog?.action !== "approve" && !reason.trim()) || Boolean(busy)
            }
            onClick={() => run(dialog.claim, dialog.action, reason.trim())}
          >
            {busy ? (
              <Spinner size="sm" />
            ) : dialog?.action === "switch" ? (
              "Confirm change"
            ) : dialog?.action === "approve" ? (
              "Approve claim"
            ) : (
              "Reject claim"
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
