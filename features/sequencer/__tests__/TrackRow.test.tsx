import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, beforeEach, vi } from "vitest";

import { useSequencerStore } from "../store/useSequencerStore";
import TrackRow from "../components/grid/TrackRow";

vi.mock(`@gsap/react`, () => ({
    useGSAP: (fn: any) => fn()
}))

describe('TrackRow - Mute and Solo Controls', () => {
    beforeEach(() => {
        useSequencerStore.setState(useSequencerStore.getInitialState(), true)
    });

    test("mute button adds track to mutedTracks", async () => {
        // Arrange
        const user = userEvent.setup();
        render(<TrackRow track="kick" index={0} />)

        // Act
        const buttonElement = screen.getByRole('button', { name: /m/i });
        await user.click(buttonElement);

        // Assert
        expect(useSequencerStore.getState().mutedTracks["kick"]).toBe(true);
    })

    test("mute button unmutes track when clicked a second time", async () => {
        // Arrange
        const user = userEvent.setup();
        render(<TrackRow track="kick" index={0} />);
        const muteButton = screen.getByRole('button', { name: /^m$/i });

        // Act
        await user.click(muteButton);
        expect(useSequencerStore.getState().mutedTracks["kick"]).toBe(true);

        await user.click(muteButton);

        // Assert
        expect(useSequencerStore.getState().mutedTracks["kick"]).toBe(false);
    })

    test("solo button adds track to soloedTracks", async () => {
        // Arrange
        const user = userEvent.setup();
        render(<TrackRow track="kick" index={0} />)

        // Act
        const buttonElement = screen.getByRole('button', { name: /s/i });
        await user.click(buttonElement);

        // Assert
        expect(useSequencerStore.getState().soloedTracks["kick"]).toBe(true);
    })

    test("solo button unsolos track when clicked a second time", async () => {
        // Arrange
        const user = userEvent.setup();
        render(<TrackRow track="kick" index={0} />);
        const soloButton = screen.getByRole('button', { name: /^s$/i });

        // Act
        await user.click(soloButton);
        expect(useSequencerStore.getState().soloedTracks["kick"]).toBe(true);

        await user.click(soloButton);

        // Assert
        expect(useSequencerStore.getState().soloedTracks["kick"]).toBe(false);
    })

})

describe('TrackRow - Volume Slider', () => {
    beforeEach(() => {
        useSequencerStore.setState(useSequencerStore.getInitialState(), true);
    });

    test('renders with the initial store volume value', () => {
        render(<TrackRow track="kick" index={0} />)
        const slider = screen.getByRole('slider', { hidden: true });
        expect(slider).toHaveAttribute('aria-valuenow', '1')
    })

    test('updates store volume when slider value changes', () => {
        render(<TrackRow track="kick" index={0} />)
        const slider = screen.getByRole("slider", { hidden: true });

        fireEvent.change(slider, { target: { value: 0.8 } })

        expect(useSequencerStore.getState().trackVolumes["kick"]).toBe(0.8);
    });
});
