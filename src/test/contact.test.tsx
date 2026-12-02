import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { CONTACT_INFO, buildGmailComposeUrl } from "@/data/contact";
import { Contact } from "@/components/portfolio/Contact";

describe("Contact email, Gmail links, and real transmission", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses alwinvj.aidev@gmail.com and generates Gmail compose URLs", () => {
    expect(CONTACT_INFO.email).toBe("alwinvj.aidev@gmail.com");
    expect(buildGmailComposeUrl()).toBe(
      "https://mail.google.com/mail/?view=cm&fs=1&to=alwinvj.aidev@gmail.com",
    );
    expect(buildGmailComposeUrl("Hello", "Body")).toBe(
      "https://mail.google.com/mail/?view=cm&fs=1&to=alwinvj.aidev@gmail.com&su=Hello&body=Body",
    );
  });

  it("validates email format and opens Gmail in a new tab on email links", () => {
    render(<Contact />);
    const emailLink = screen.getByRole("link", { name: /alwinvj\.aidev@gmail\.com/i });
    expect(emailLink).toHaveAttribute(
      "href",
      "https://mail.google.com/mail/?view=cm&fs=1&to=alwinvj.aidev@gmail.com",
    );
    expect(emailLink).toHaveAttribute("target", "_blank");

    const openMailBtn = screen.getByRole("link", { name: /open mail client/i });
    expect(openMailBtn.getAttribute("href")).toMatch(
      /^https:\/\/mail\.google\.com\/mail\/\?view=cm&fs=1&to=alwinvj\.aidev@gmail\.com/,
    );
    expect(openMailBtn).toHaveAttribute("target", "_blank");

    fireEvent.change(screen.getByPlaceholderText("Ada Lovelace"), { target: { value: "Ada" } });
    fireEvent.change(screen.getByPlaceholderText("ada@lab.ai"), {
      target: { value: "invalid-email" },
    });
    fireEvent.change(screen.getByPlaceholderText("Tell me about your project…"), {
      target: { value: "Hello" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send transmission/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("Please enter a valid email address.");
  });

  it("shows error when delivery fails and succeeds only when provider confirms", async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("Network offline"));
    vi.stubGlobal("fetch", fetchMock);

    render(<Contact />);
    fireEvent.change(screen.getByPlaceholderText("Ada Lovelace"), { target: { value: "Ada" } });
    fireEvent.change(screen.getByPlaceholderText("ada@lab.ai"), {
      target: { value: "ada@lab.ai" },
    });
    fireEvent.change(screen.getByPlaceholderText("Tell me about your project…"), {
      target: { value: "Testing real failure" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send transmission/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/Transmission failed/i);
    });
    expect(screen.queryByRole("status")).toBeNull();

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: "true", message: "The form was submitted successfully." }),
    });
    fireEvent.click(screen.getByRole("button", { name: /send transmission/i }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "Message delivered to alwinvj.aidev@gmail.com",
      );
    });
  });
});
