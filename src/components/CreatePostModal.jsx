import { useContext, useEffect, useRef, useState } from "react";
import { Button, Form, Modal, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { addPostAPI } from "../server/allAPI";
import { userContext } from "../context/userContext";
import placeholder from "../assets/image-upload.png";

const blank = {
  type: "lost",
  category: "Other",
  title: "",
  description: "",
  location: "",
  area: "",
  venue: "",
  date: "",
  timeRange: "",
  characteristics: "",
  image: null,
};
const categories = [
  "Electronics",
  "Documents",
  "Accessories",
  "Wallets and bags",
  "Clothing",
  "Keys",
  "Pets",
  "Vehicles",
  "Other",
];

export default function CreatePostModal() {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState(blank);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const photoInput = useRef(null);
  const { fetchAllPosts } = useContext(userContext);
  useEffect(() => {
    if (!form.image) {
      setPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(form.image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form.image]);
  const set = (key) => (event) =>
    setForm((old) => ({ ...old, [key]: event.target.value }));
  const close = () => {
    setShow(false);
    setForm(blank);
  };
  const submit = async (event) => {
    event.preventDefault();
    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.location.trim() ||
      !form.date ||
      !form.image
    )
      return toast.warning(
        "Add the item details, approximate date, location, and a photo.",
      );
    if (form.type === "found" && !form.characteristics.trim())
      return toast.warning(
        "Add at least one private detail that can help verify ownership.",
      );
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && key !== "image") body.append(key, value);
    });
    body.append("postImage", form.image);
    const token = sessionStorage.getItem("token");
    setLoading(true);
    try {
      const response = await addPostAPI(body, {
        authorization: `Bearer ${token}`,
      });
      toast.success(response.data.message || "Report published");
      close();
      await fetchAllPosts();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not publish this report",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <Button onClick={() => setShow(true)}>Create report</Button>
      <Modal
        show={show}
        onHide={close}
        size="lg"
        centered
        scrollable
        fullscreen="sm-down"
        dialogClassName="create-post-dialog"
      >
        <Modal.Header closeButton>
          <Modal.Title>Create a lost or found report</Modal.Title>
        </Modal.Header>
        <Form onSubmit={submit} className="create-post-form">
          <Modal.Body className="create-post-body d-grid gap-3">
            <p className="text-muted mb-0">
              Public details help the community search. Private details are only
              shared with the finder reviewing a claim.
            </p>
            <div className="row g-3">
              <Form.Group className="col-sm-6">
                <Form.Label>Report type</Form.Label>
                <Form.Select value={form.type} onChange={set("type")}>
                  <option value="lost">I lost an item</option>
                  <option value="found">I found an item</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="col-sm-6">
                <Form.Label>Category</Form.Label>
                <Form.Select value={form.category} onChange={set("category")}>
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
            <div className="row g-3">
              <Form.Group className="col-sm-6">
                <Form.Label>Item name</Form.Label>
                <Form.Control
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={set("title")}
                  placeholder="e.g. Black smartphone"
                />
              </Form.Group>
              <Form.Group className="col-sm-6">
                <Form.Label>Approximate date</Form.Label>
                <Form.Control
                  required
                  type="date"
                  value={form.date}
                  onChange={set("date")}
                  max={new Date().toISOString().slice(0, 10)}
                />
              </Form.Group>
            </div>
            <Form.Group>
              <Form.Label>Public description</Form.Label>
              <Form.Control
                required
                as="textarea"
                rows={3}
                maxLength={2000}
                value={form.description}
                onChange={set("description")}
                placeholder="Describe visible details without revealing private proof."
              />
            </Form.Group>
            <div className="row g-3">
              <Form.Group className="col-sm-6">
                <Form.Label>General location</Form.Label>
                <Form.Control
                  required
                  value={form.location}
                  onChange={set("location")}
                  placeholder="Town or neighborhood"
                />
              </Form.Group>
              <Form.Group className="col-sm-6">
                <Form.Label>Area / locality</Form.Label>
                <Form.Control value={form.area} onChange={set("area")} />
              </Form.Group>
            </div>
            <div className="row g-3">
              <Form.Group className="col-sm-6">
                <Form.Label>Venue</Form.Label>
                <Form.Control
                  value={form.venue}
                  onChange={set("venue")}
                  placeholder="Station, park, shop…"
                />
              </Form.Group>
              <Form.Group className="col-sm-6">
                <Form.Label>Approximate time</Form.Label>
                <Form.Control
                  value={form.timeRange}
                  onChange={set("timeRange")}
                  placeholder="Morning, around 3–5 pm…"
                />
              </Form.Group>
            </div>
            {form.type === "found" && (
              <Form.Group>
                <Form.Label>Private ownership verification details</Form.Label>
                <Form.Control
                  required
                  as="textarea"
                  rows={3}
                  maxLength={2000}
                  value={form.characteristics}
                  onChange={set("characteristics")}
                  placeholder="Details only the true owner is likely to know"
                />
                <Form.Text>
                  Only the finder and authorized moderators can review this. It
                  is never shown publicly.
                </Form.Text>
              </Form.Group>
            )}
            <Form.Group>
              <Form.Label>Item photo</Form.Label>
              <Form.Control
                ref={photoInput}
                id="create-post-photo"
                className="visually-hidden"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Choose an item photo"
                onChange={(event) =>
                  setForm((old) => ({
                    ...old,
                    image: event.target.files?.[0] || null,
                  }))
                }
              />
              <div className="create-photo-row">
                <button
                  type="button"
                  className="create-photo-picker"
                  onClick={() => photoInput.current?.click()}
                  aria-label={
                    form.image
                      ? "Change selected item photo"
                      : "Choose an item photo"
                  }
                >
                  {preview ? (
                    <img src={preview} alt="Selected item preview" />
                  ) : (
                    <>
                      <img src={placeholder} alt="" />
                      <span>
                        <i
                          className="fa-solid fa-cloud-arrow-up me-2"
                          aria-hidden="true"
                        ></i>
                        Click to choose a photo
                      </span>
                    </>
                  )}
                </button>
                {preview && (
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    type="button"
                    onClick={() => {
                      setForm((old) => ({ ...old, image: null }));
                      if (photoInput.current) photoInput.current.value = "";
                    }}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner size="sm" /> Publishing…
                </>
              ) : (
                "Publish report"
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
