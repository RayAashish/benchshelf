// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { ALL_CATEGORIES } from "../src/core/constants";
import {
  AudioSynthView,
  BatchImageView,
  CategoryIcon,
  DropZone,
  FileCard,
  ImageConvertView,
  ImageFilterView,
  MediaInspectorView,
  MediaProcessView,
  MediaRecorderView,
  MoreOptions,
  MultiFileList,
  PdfInspectView,
  PdfTransformView,
  PlannedToolPlaceholder,
  PrimaryButton,
  ReferenceToolView,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  TextFileInputField,
  TextTransformView,
  ToolLayout,
} from "../src/core/ui";
import { FileTransferProvider } from "../src/core/runtime/fileContext";
import {
  formatBytes,
  formatSavingsSummary,
  fromBrowserFile,
  getExtension,
  readToolboxFileBytes,
  readToolboxFileText,
  replaceExtension,
  saveOutputFile,
} from "../src/core/runtime/fileTypes";
import { openBuyMeACoffee } from "../src/core/runtime/opener";

describe("core UI components & runtime helpers", () => {
  it("renders all shared UI primitives and handles user interactions", async () => {
    const onSelect = vi.fn();
    const onReplace = vi.fn();
    const onFiles = vi.fn();
    const onAction = vi.fn();
    const onSecondary = vi.fn();
    const onMultiChange = vi.fn();

    const sampleBrowserFile = new File(["hello world"], "notes.txt", { type: "text/plain" });
    const toolboxFile = fromBrowserFile(sampleBrowserFile);

    render(
      <FileTransferProvider>
        <ToolLayout title="Sample Tool" description="Does something useful." error="Minor issue">
          <StepLabel step={1} label="YOUR FILE" rightSlot={<span>1 file</span>} />
          <DropZone onFilesSelected={onFiles} />
          <FileCard file={toolboxFile} onReplace={onReplace} accept={[".txt"]} />
          <MultiFileList
            files={[
              toolboxFile,
              { name: "second.txt", size: 20, type: "text/plain", bytes: new Uint8Array(20) },
            ]}
            onChange={onMultiChange}
          />
          <SegmentedChoice
            ariaLabel="Quality"
            value="balanced"
            onChange={onSelect}
            options={[
              { value: "small", label: "Small", hint: "Tiny" },
              { value: "balanced", label: "Balanced" },
            ]}
          />
          <MoreOptions>
            <span>Advanced control</span>
          </MoreOptions>
          <TextFileInputField id="tf-input" value="hello" onChange={onSelect} monospace />
          <PrimaryButton onClick={onAction}>Run tool</PrimaryButton>
          <PrimaryButton loading>Loading</PrimaryButton>
          <ResultBar
            headline="Done."
            detail="Saved 50%"
            actionLabel="Save"
            onAction={onAction}
            secondaryActionLabel="Copy"
            onSecondaryAction={onSecondary}
          />
          <PlannedToolPlaceholder name="Future Tool" />
          <ImageConvertView
            title="Convert"
            description="Switch formats"
            accept={[".png", ".jpg"]}
            allowBackgroundChoice
          />
        </ToolLayout>
      </FileTransferProvider>
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Minor issue");
    expect(screen.getAllByText("notes.txt").length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getAllByRole("radio", { name: /Small/i })[0]);
    expect(onSelect).toHaveBeenCalledWith("small");

    fireEvent.click(screen.getAllByRole("button", { name: "More options" })[0]);
    expect(screen.getByText("Advanced control")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Save" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Copy" })[0]);
    expect(onAction).toHaveBeenCalled();
    expect(onSecondary).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    fireEvent.click(screen.getByRole("button", { name: "Move notes.txt down" }));
    expect(onMultiChange).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Remove second.txt" }));

    // Drag events on DropZone
    const dz = screen.getAllByTestId("drop-zone")[0];
    fireEvent.dragOver(dz);
    fireEvent.dragLeave(dz);
    fireEvent.drop(dz, { dataTransfer: { files: [sampleBrowserFile] } });
    expect(onFiles).toHaveBeenCalled();
  });

  it("renders every CategoryIcon cleanly", () => {
    const icons = [
      "image",
      "pdf",
      "media",
      "text",
      "code",
      "calculator",
      "design",
      "files",
      "security",
      "career",
      "social",
    ] as const;
    const { container } = render(
      <div>
        {icons.map((icon) => (
          <CategoryIcon key={icon} name={icon} />
        ))}
      </div>
    );
    expect(container.querySelectorAll("svg")).toHaveLength(icons.length);
    expect(ALL_CATEGORIES.length).toBe(13);
  });

  it("navigates across Home, Categories, Category, DroppedFile, and Buy me a coffee", async () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    window.location.hash = "#/";
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Buy me a coffee" }));
    expect(openSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Browse all categories/i }));
    expect(screen.getByRole("heading", { name: "All categories" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Security & Privacy/i }));
    expect(screen.getByRole("heading", { name: "Security & Privacy" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /All tools/i }));
    expect(screen.getByRole("heading", { name: "What would you like to do?" })).toBeInTheDocument();

    // Open a tool via Cmd+K search palette
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const search = screen.getByRole("searchbox", { name: "Search palette input" });
    expect(document.activeElement).toBe(search);
    fireEvent.keyDown(search, { key: "Escape" });

    // Unknown tool route displays friendly not found state
    window.location.hash = "#/tool/does-not-exist";
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(screen.getByRole("heading", { name: "Tool not found" })).toBeInTheDocument();
    openSpy.mockRestore();
  });

  it("handles fileType formatting, text reading, and browser saving", async () => {
    expect(getExtension("photo.JPG")).toBe(".jpg");
    expect(getExtension("noext")).toBe("");
    expect(replaceExtension("photo.png", "jpg", "-out")).toBe("photo-out.jpg");
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
    expect(formatBytes(2 * 1024 ** 3)).toBe("2.00 GB");

    expect(formatSavingsSummary(1000, 250)).toEqual({
      headline: "Done. 1000 B → 250 B",
      detail: "You saved 75%",
    });
    expect(formatSavingsSummary(100, 100).detail).toBe("Same file size");
    expect(formatSavingsSummary(100, 150).detail).toBe("50% larger than original");
    expect(formatSavingsSummary(0, 10).detail).toBe("Ready to save");

    const fileObj = {
      name: "hello.txt",
      size: 5,
      type: "text/plain",
      bytes: new TextEncoder().encode("hello"),
    };
    expect(await readToolboxFileBytes(fileObj)).toEqual(new TextEncoder().encode("hello"));
    expect(await readToolboxFileText(fileObj)).toBe("hello");

    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => "blob:mock");
      URL.revokeObjectURL = vi.fn();
    }
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const saved = await saveOutputFile("data", "out.txt", "text/plain");
    expect(saved).toBe(true);
    anchorClickSpy.mockRestore();

    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    await openBuyMeACoffee();
    expect(openSpy).toHaveBeenCalled();
    openSpy.mockRestore();
  });

  it("renders Wave B shared views (ImageFilterView, BatchImageView, PdfInspectView, PdfTransformView)", async () => {
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    pdf.addPage([300, 400]);
    const pdfBytes = new Uint8Array(await pdf.save());
    const pdfFile = new File([pdfBytes], "sample.pdf", { type: "application/pdf" });
    if (!pdfFile.arrayBuffer) {
      Object.defineProperty(pdfFile, "arrayBuffer", {
        value: async () => pdfBytes.buffer.slice(0),
      });
    }

    const pngFile = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2])], "pic.png", {
      type: "image/png",
    });
    Object.defineProperty(pngFile, "arrayBuffer", {
      value: async () => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2]).buffer,
    });

    const { rerender } = render(
      <FileTransferProvider>
        <ImageFilterView
          title="Filter Test"
          description="Apply tone"
          buttonLabel="Run filter"
          outputSuffix="-flt"
          controls={[
            { id: "r", label: "Strength", type: "range", min: 1, max: 10, defaultValue: 3 },
            { id: "c", label: "Tint", type: "color", defaultValue: "#2F5BEA" },
            {
              id: "m",
              label: "Mode",
              type: "select",
              defaultValue: "a",
              options: [
                { value: "a", label: "Option A" },
                { value: "b", label: "Option B" },
              ],
            },
          ]}
          buildSpec={() => ({ kind: "grayscale" })}
        />
      </FileTransferProvider>
    );
    fireEvent.change(screen.getByLabelText("Strength"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Tint"), { target: { value: "#112233" } });
    fireEvent.click(screen.getByRole("radio", { name: /Option B/i }));
    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    fireEvent.drop(screen.getByTestId("drop-zone"), { dataTransfer: { files: [pngFile] } });
    fireEvent.click(screen.getByRole("button", { name: "Run filter" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    rerender(
      <FileTransferProvider>
        <BatchImageView
          title="Batch Test"
          description="Batch process"
          buttonLabel="Run batch"
          zipName="out.zip"
          processOne={async (bytes, name) => ({ name, bytes, mime: "image/png" })}
        />
      </FileTransferProvider>
    );
    fireEvent.drop(screen.getByTestId("drop-zone"), { dataTransfer: { files: [pngFile] } });
    fireEvent.click(screen.getByRole("button", { name: /^Run batch/i }));
    expect(await screen.findByRole("button", { name: /Save ZIP/i })).toBeInTheDocument();

    rerender(
      <FileTransferProvider>
        <PdfInspectView
          title="Inspect PDF"
          description="Inspect fields"
          buttonLabel="Inspect now"
          renderReport={(info) => ({
            headline: `${info.pageCount} page`,
            detail: info.version,
            rows: [{ label: "Version", value: info.version }],
            jsonSummary: info,
          })}
        />
      </FileTransferProvider>
    );
    fireEvent.drop(screen.getByTestId("drop-zone"), { dataTransfer: { files: [pdfFile] } });
    fireEvent.click(screen.getByRole("button", { name: "Inspect now" }));
    expect(await screen.findByText("1 page")).toBeInTheDocument();

    rerender(
      <FileTransferProvider>
        <PdfTransformView
          title="Transform PDF"
          description="Modify PDF"
          buttonLabel="Transform now"
          outputSuffix="-out"
          transform={async (bytes) => ({ bytes, headline: "Transformed 1 page" })}
        />
      </FileTransferProvider>
    );
    fireEvent.drop(screen.getByTestId("drop-zone"), { dataTransfer: { files: [pdfFile] } });
    fireEvent.click(screen.getByRole("button", { name: "Transform now" }));
    expect(await screen.findByText("Transformed 1 page")).toBeInTheDocument();
  });

  it("renders Wave C shared media views (MediaProcessView, MediaInspectorView, AudioSynthView, MediaRecorderView)", async () => {
    const { encodeWavPcm16 } = await import("../src/core/engines/audioSynthEngine");
    const wavBytes = encodeWavPcm16(new Float32Array(2205), null, 44100);
    const wavFile = new File([new Uint8Array(wavBytes).buffer], "clip.wav", { type: "audio/wav" });
    Object.defineProperty(wavFile, "arrayBuffer", {
      value: async () => wavBytes.buffer.slice(0),
    });

    const prevCreate = URL.createObjectURL;
    const prevRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:wavec-mock");
    URL.revokeObjectURL = vi.fn();
    try {
      const { rerender } = render(
        <FileTransferProvider>
          <AudioSynthView
            toolId="dtmf-generator"
            title="DTMF Test"
            description="Dial tone synth"
            mode="dtmf"
          />
        </FileTransferProvider>
      );
      fireEvent.click(screen.getByRole("button", { name: "Try an example" }));
      fireEvent.click(screen.getByRole("button", { name: "Generate WAV audio" }));
      expect(await screen.findByText(/Done\. Generated/i)).toBeInTheDocument();

      rerender(
        <FileTransferProvider>
          <MediaInspectorView
            toolId="audio-waveform"
            title="Waveform Test"
            description="Draw wave"
            accept={[".wav"]}
            mode="waveform"
          />
        </FileTransferProvider>
      );
      fireEvent.drop(screen.getByTestId("drop-zone"), { dataTransfer: { files: [wavFile] } });
      fireEvent.click(screen.getByRole("button", { name: "Draw waveform" }));
      expect(await screen.findByText("Waveform ready")).toBeInTheDocument();

      rerender(
        <FileTransferProvider>
          <MediaProcessView
            toolId="audio-converter"
            title="Audio Convert Test"
            description="Convert audio"
            accept={[".wav"]}
            operation="audio-convert"
            actionLabel="Convert audio"
            outputExtension="mp3"
          />
        </FileTransferProvider>
      );
      fireEvent.drop(screen.getByTestId("drop-zone"), { dataTransfer: { files: [wavFile] } });
      fireEvent.click(screen.getByRole("button", { name: "Convert audio" }));
      expect(await screen.findByText(/Done\./i)).toBeInTheDocument();

      rerender(
        <FileTransferProvider>
          <MediaRecorderView
            toolId="voice-recorder"
            title="Voice Rec"
            description="Record mic"
            mode="voice"
          />
        </FileTransferProvider>
      );
      expect(screen.getByRole("button", { name: "Start recording" })).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Start recording" }));
      expect(await screen.findByRole("alert")).toBeInTheDocument();

      // Cover Binaural + Frequency Sweep synth modes
      rerender(
        <FileTransferProvider>
          <AudioSynthView
            toolId="binaural-beats"
            title="Binaural"
            description="Stereo tones"
            mode="binaural"
          />
        </FileTransferProvider>
      );
      fireEvent.click(screen.getByRole("radio", { name: /Theta/i }));
      fireEvent.click(screen.getByRole("button", { name: "Try an example" }));
      fireEvent.click(screen.getByRole("button", { name: "Generate WAV audio" }));
      expect(await screen.findByText(/Stereo WAV/i)).toBeInTheDocument();

      rerender(
        <FileTransferProvider>
          <AudioSynthView
            toolId="frequency-sweep"
            title="Sweep"
            description="Test sweep"
            mode="sweep"
          />
        </FileTransferProvider>
      );
      fireEvent.click(screen.getByRole("radio", { name: /Linear/i }));
      fireEvent.click(screen.getByRole("button", { name: "Try an example" }));
      fireEvent.click(screen.getByRole("button", { name: "Generate WAV audio" }));
      expect(await screen.findByText(/Hz to/i)).toBeInTheDocument();

      // Cover full MediaProcessView controls (time window, dims/crop, factor, semitones, fades, gif/grid, pitch)
      rerender(
        <FileTransferProvider>
          <MediaProcessView
            toolId="video-crop"
            title="Crop Video"
            description="Crop and transform"
            accept={[".mp4", ".wav"]}
            operation="video-crop"
            actionLabel="Process crop"
            presets={[
              { value: "p1", label: "Preset 1" },
              { value: "p2", label: "Preset 2" },
            ]}
            showTimeWindow
            showDimensions
            showCropOffsets
            showFactorInput={{ label: "Speed", min: 0.5, max: 2, step: 0.25, defaultValue: 1 }}
            showSemitoneInput
            showFadeInputs
            showGifControls
            showGridControls
            showPreservePitchToggle
            outputExtension="mp4"
          />
        </FileTransferProvider>
      );
      fireEvent.drop(screen.getByTestId("drop-zone"), { dataTransfer: { files: [wavFile] } });
      fireEvent.click(screen.getByRole("radio", { name: /Preset 2/i }));
      fireEvent.change(screen.getByLabelText("Width (px)"), { target: { value: "320" } });
      fireEvent.change(screen.getByLabelText("Height (px)"), { target: { value: "240" } });
      fireEvent.change(screen.getByLabelText("Left offset X (px)"), { target: { value: "10" } });
      fireEvent.change(screen.getByLabelText("Top offset Y (px)"), { target: { value: "10" } });
      fireEvent.change(screen.getByLabelText("Fade in (seconds)"), { target: { value: "0.5" } });
      fireEvent.change(screen.getByLabelText("Fade out (seconds)"), { target: { value: "0.5" } });
      fireEvent.click(screen.getByRole("button", { name: "More options" }));
      fireEvent.click(screen.getByLabelText("Keep original voice pitch"));
      fireEvent.click(screen.getByRole("button", { name: "Process crop" }));
      expect(await screen.findByText(/Done\./i)).toBeInTheDocument();

      // Cover MediaInspectorView in inspect & spectrogram modes
      rerender(
        <FileTransferProvider>
          <MediaInspectorView
            toolId="media-info"
            title="Media Info"
            description="Inspect tags"
            accept={[".wav"]}
            mode="inspect"
          />
        </FileTransferProvider>
      );
      fireEvent.drop(screen.getByTestId("drop-zone"), { dataTransfer: { files: [wavFile] } });
      fireEvent.click(screen.getByRole("button", { name: "Inspect file" }));
      expect(await screen.findByText("Inspected WAV (RIFF PCM)")).toBeInTheDocument();

      // Cover active recording flow in MediaRecorderView with mocked MediaRecorder & MediaDevices
      const origMediaDevices = navigator.mediaDevices;
      const origRecorder = globalThis.MediaRecorder;
      class MockRecorder {
        static isTypeSupported = () => true;
        state: "inactive" | "recording" | "paused" = "inactive";
        mimeType = "audio/webm";
        ondataavailable: ((e: { data: Blob }) => void) | null = null;
        onstop: (() => void) | null = null;
        start() {
          this.state = "recording";
        }
        pause() {
          this.state = "paused";
        }
        resume() {
          this.state = "recording";
        }
        stop() {
          this.state = "inactive";
          const dataBlob = new Blob([new Uint8Array([1, 2, 3, 4])], { type: "audio/webm" });
          Object.defineProperty(dataBlob, "arrayBuffer", {
            value: async () => new Uint8Array([1, 2, 3, 4]).buffer,
          });
          this.ondataavailable?.({ data: dataBlob });
          this.onstop?.();
        }
      }
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: {
          getUserMedia: vi.fn(async () => ({
            getTracks: () => [{ stop: vi.fn(), addEventListener: vi.fn() }],
          })),
        },
      });
      globalThis.MediaRecorder = MockRecorder as unknown as typeof MediaRecorder;
      try {
        rerender(
          <FileTransferProvider>
            <MediaRecorderView
              toolId="webcam-recorder"
              title="Webcam"
              description="Camera capture"
              mode="webcam"
            />
          </FileTransferProvider>
        );
        fireEvent.click(screen.getByRole("button", { name: "Start recording" }));
        expect(await screen.findByRole("button", { name: "Pause" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Pause" }));
        expect(screen.getByRole("button", { name: "Resume" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Resume" }));
        fireEvent.click(screen.getByRole("button", { name: "Stop recording" }));
        expect(await screen.findByRole("button", { name: "Save recording" })).toBeInTheDocument();
      } finally {
        Object.defineProperty(navigator, "mediaDevices", {
          configurable: true,
          value: origMediaDevices,
        });
        globalThis.MediaRecorder = origRecorder;
      }
    } finally {
      URL.createObjectURL = prevCreate;
      URL.revokeObjectURL = prevRevoke;
    }
  });

  it("renders Wave D shared TextTransformView and ReferenceToolView modes cleanly", async () => {
    const { rerender } = render(
      <FileTransferProvider>
        <TextTransformView
          toolId="test-transform"
          title="Transform Test"
          description="Transform and preview"
          actionLabel="Run transform"
          exampleInput="hello"
          secondaryInputLabel="Second input"
          exampleSecondaryInput="world"
          presets={[
            { value: "m1", label: "Mode 1" },
            { value: "m2", label: "Mode 2" },
          ]}
          paramFields={[
            { id: "count", label: "Count", type: "number", defaultValue: 2 },
            {
              id: "flag",
              label: "Include tag",
              type: "checkbox",
              defaultValue: false,
              advanced: true,
            },
          ]}
          run={({ input, secondaryInput, preset, params }) => ({
            output: `${input}-${secondaryInput}-${preset}-${params.count}`,
            summary: "Done transform",
            stats: [{ label: "Items", value: 2 }],
            previewSvg: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>',
          })}
        />
      </FileTransferProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Try an example" }));
    fireEvent.click(screen.getByRole("radio", { name: /Mode 2/i }));
    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    fireEvent.click(screen.getByLabelText("Include tag"));
    fireEvent.click(screen.getByRole("button", { name: "Run transform" }));
    expect(await screen.findByText("Done transform")).toBeInTheDocument();

    rerender(
      <FileTransferProvider>
        <ReferenceToolView
          toolId="http-status"
          title="HTTP Status"
          description="Status codes"
          mode="table"
          rows={[
            { code: "200", label: "OK", detail: "Success" },
            { code: "404", label: "Not Found", detail: "Missing" },
          ]}
        />
      </FileTransferProvider>
    );
    fireEvent.change(screen.getByPlaceholderText(/Filter by code/i), { target: { value: "404" } });
    expect(screen.getByText("Not Found")).toBeInTheDocument();

    rerender(
      <FileTransferProvider>
        <ReferenceToolView
          toolId="keyboard-tester"
          title="Keyboard Tester"
          description="Inspect keys"
          mode="keyboard"
        />
      </FileTransferProvider>
    );
    fireEvent.keyDown(window, { key: "K", code: "KeyK", shiftKey: true });
    expect(screen.getByText("KeyK")).toBeInTheDocument();

    rerender(
      <FileTransferProvider>
        <ReferenceToolView
          toolId="browser-info"
          title="System Info"
          description="App specs"
          mode="system-info"
        />
      </FileTransferProvider>
    );
    expect(screen.getByText(/100% Local/i)).toBeInTheDocument();

    rerender(
      <FileTransferProvider>
        <ReferenceToolView
          toolId="javascript-playground"
          title="JS Sandbox"
          description="Safe evaluator"
          mode="playground"
          playgroundKind="js"
          defaultCode="const a = 3 + 4; console.log(a);"
        />
      </FileTransferProvider>
    );
    fireEvent.click(screen.getByRole("button", { name: "Run safely offline" }));
    expect(await screen.findByText("7")).toBeInTheDocument();

    rerender(
      <FileTransferProvider>
        <ReferenceToolView toolId="totp-generator" title="TOTP" description="2FA" mode="totp" />
      </FileTransferProvider>
    );
    expect(await screen.findByText(/2FA Code:/i)).toBeInTheDocument();
  });
});
