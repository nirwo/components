import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import LinearProgress from "@mui/material/LinearProgress";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import MuiSlider from "@mui/material/Slider";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import MuiSwitch from "@mui/material/Switch";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import { PrismScope, Segmented, Slider } from "../../src";

const HUE_RAMP = "linear-gradient(to right in oklch longer hue, oklch(62% 0.2 0), oklch(62% 0.2 360))";

/** Stock Material UI components, with nothing but the Prism theme from PrismScope. */
export function MuiTour() {
  const [hue, setHue] = useState(200);
  const [scheme, setScheme] = useState<"system" | "light" | "dark">("system");
  const [tab, setTab] = useState(0);
  const [view, setView] = useState("week");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [isSnackOpen, setIsSnackOpen] = useState(false);

  return (
    <PrismScope hue={hue} scheme={scheme === "system" ? undefined : scheme} className="tour">
      <div className="tour__inner">
        <header>
          <Typography variant="h1" component="h1" sx={{ mb: 1.5 }}>
            Prism for Material UI 9
          </Typography>
          <Typography sx={{ color: "text.secondary", maxWidth: 640, fontSize: 18 }}>
            Every component below is stock Material UI. PrismScope gives it the Prism theme, so the hue and the scheme
            reach MUI too. Further down, the kit&apos;s own showcase runs on the MUI build.
          </Typography>
        </header>

        <div className="tour__grid">
          <Slider label="Hue" min={0} max={360} value={hue} onValueChange={setHue} format={(value) => `${value}°`} track={HUE_RAMP} />
          <Segmented
            label="Scheme"
            value={scheme}
            onValueChange={setScheme}
            options={[
              { value: "system", label: "System" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
        </div>

        <div className="tour__grid">
          <Card>
            <CardContent>
              <Typography variant="h3" component="h2" gutterBottom>
                Buttons and chips
              </Typography>
              <div className="tour__row">
                <Button>Publish</Button>
                <Button color="secondary">Go live</Button>
                <Button variant="outlined">Preview</Button>
                <Button variant="text">Cancel</Button>
                <Button color="error">Delete</Button>
              </div>
              <div className="tour__row" style={{ marginTop: 16 }}>
                <Chip label="Draft" />
                <Chip label="Scheduled" color="primary" />
                <Chip label="Live" color="secondary" />
                <Chip label="Failed" color="error" onDelete={() => undefined} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h3" component="h2" gutterBottom>
                Inputs
              </Typography>
              <Stack spacing={2}>
                <TextField label="Episode title" defaultValue="The quiet hour" />
                <TextField label="Guest email" error helperText="Enter an address like name@example.com" defaultValue="amara@" />
                <div className="tour__row">
                  <FormControlLabel control={<MuiSwitch defaultChecked />} label="Auto-level voices" />
                  <FormControlLabel control={<Checkbox defaultChecked />} label="Add chapters" />
                </div>
                <MuiSlider defaultValue={60} aria-label="Loudness" />
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h3" component="h2" gutterBottom>
                Navigation
              </Typography>
              <Tabs value={tab} onChange={(_event, next: number) => setTab(next)} aria-label="Episode sections">
                <Tab label="Notes" />
                <Tab label="Guests" />
                <Tab label="Chapters" />
              </Tabs>
              <Stack spacing={2} sx={{ mt: 2 }}>
                <ToggleButtonGroup exclusive value={view} onChange={(_event, next: string | null) => next && setView(next)} aria-label="Range">
                  <ToggleButton value="day">Day</ToggleButton>
                  <ToggleButton value="week">Week</ToggleButton>
                  <ToggleButton value="month">Month</ToggleButton>
                </ToggleButtonGroup>
                <Pagination count={8} defaultPage={3} />
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h3" component="h2" gutterBottom>
                Feedback
              </Typography>
              <Stack spacing={1.5}>
                <Alert severity="success">Episode 42 is published.</Alert>
                <Alert severity="warning">Two guests have not signed the release.</Alert>
                <Alert severity="error">The upload stopped at 61%.</Alert>
                <LinearProgress variant="determinate" value={61} aria-label="Upload" />
              </Stack>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2, gap: 1, flexWrap: "wrap" }}>
              <Button onClick={() => setIsDialogOpen(true)}>Open dialog</Button>
              <Button variant="outlined" onClick={(event) => setMenuAnchor(event.currentTarget)}>
                Open menu
              </Button>
              <Tooltip title="Shows a snackbar" arrow>
                <Button variant="text" onClick={() => setIsSnackOpen(true)}>
                  Snackbar
                </Button>
              </Tooltip>
            </CardActions>
          </Card>
        </div>

        <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)} aria-labelledby="tour-dialog">
          <DialogTitle id="tour-dialog">Publish episode 42?</DialogTitle>
          <DialogContent>Listeners get it in their feed within a few minutes.</DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button variant="text" onClick={() => setIsDialogOpen(false)}>
              Not yet
            </Button>
            <Button onClick={() => setIsDialogOpen(false)}>Publish</Button>
          </DialogActions>
        </Dialog>
        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
          <MenuItem onClick={() => setMenuAnchor(null)}>Duplicate</MenuItem>
          <MenuItem onClick={() => setMenuAnchor(null)}>Move to season 3</MenuItem>
          <MenuItem onClick={() => setMenuAnchor(null)} sx={{ color: "error.main" }}>
            Delete
          </MenuItem>
        </Menu>
        <Snackbar open={isSnackOpen} autoHideDuration={4000} onClose={() => setIsSnackOpen(false)} message="Chapters saved" />
      </div>
    </PrismScope>
  );
}
