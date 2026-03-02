import { useFetcher } from "react-router";
import { useIntl } from "react-intl";
import { PixelButton } from "./ui/PixelButton";

export function ContactForm() {
  const fetcher = useFetcher();
  const intl = useIntl();
  const isSubmitting = fetcher.state === "submitting";
  const isSuccess = fetcher.data?.success === true;
  const error = fetcher.data?.error;

  return (
    <fetcher.Form method="post" className="space-y-4">
      <div>
        <label
          htmlFor="name"
          className="block font-display text-pixel-xs text-neon-green mb-2 uppercase"
        >
          {intl.formatMessage({ id: "contact.form.name" })}
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          className="w-full bg-bg-dark border-2 border-border-dim px-4 py-2 font-body text-vt-base text-text-primary focus:border-neon-green focus:outline-none transition-colors"
          placeholder={intl.formatMessage({ id: "contact.form.namePlaceholder" })}
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block font-display text-pixel-xs text-neon-green mb-2 uppercase"
        >
          {intl.formatMessage({ id: "contact.form.email" })}
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className="w-full bg-bg-dark border-2 border-border-dim px-4 py-2 font-body text-vt-base text-text-primary focus:border-neon-green focus:outline-none transition-colors"
          placeholder={intl.formatMessage({ id: "contact.form.emailPlaceholder" })}
        />
      </div>

      <div>
        <label
          htmlFor="message"
          className="block font-display text-pixel-xs text-neon-green mb-2 uppercase"
        >
          {intl.formatMessage({ id: "contact.form.message" })}
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          className="w-full bg-bg-dark border-2 border-border-dim px-4 py-2 font-body text-vt-base text-text-primary focus:border-neon-green focus:outline-none transition-colors resize-none"
          placeholder={intl.formatMessage({ id: "contact.form.messagePlaceholder" })}
        />
      </div>

      <PixelButton
        type="submit"
        variant="primary"
        size="lg"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting
          ? intl.formatMessage({ id: "contact.form.sending" })
          : intl.formatMessage({ id: "contact.form.send" })}
      </PixelButton>

      {isSuccess && (
        <p className="font-body text-vt-base text-neon-green text-center">
          {intl.formatMessage({ id: "contact.form.success" })}
        </p>
      )}
      {error && (
        <p className="font-body text-vt-base text-error-red text-center">
          {intl.formatMessage({ id: "contact.form.error" })}
        </p>
      )}
    </fetcher.Form>
  );
}
